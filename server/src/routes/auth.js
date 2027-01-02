import { Router } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import {
    AUTH_COOKIE_NAME,
    getAuthCookieOptions,
    getBaseCookieOptions,
    getJwtExpiresIn,
    getJwtSecret,
} from '../config/auth.js';
import { requireAuth } from '../middleware/requireAuth.js';
import OrganisationUnit from '../models/OrganisationUnit.js';
import Role from '../models/Role.js';
import User from '../models/User.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import {
    getRoleAuthorityRank,
    getRoleOrgScope,
    resolveEffectivePermissions,
} from '../utils/rbacHierarchy.js';
const router = Router();

const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export function createLoginRateLimiters({
    windowMs = LOGIN_WINDOW_MS,
    ipLimit = 30,
    accountLimit = 8,
} = {}) {
    const loginIpRateLimiter = rateLimit({
        windowMs,
        limit: ipLimit,
        skipSuccessfulRequests: true,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        keyGenerator: (req) => ipKeyGenerator(req.ip || req.socket?.remoteAddress || 'unknown'),
        message: {
            status: 'error',
            message: 'Too many failed login attempts from this network. Please try again later.',
        },
    });

    const loginAccountRateLimiter = rateLimit({
        windowMs,
        limit: accountLimit,
        skipSuccessfulRequests: true,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        validate: { ip: false, keyGeneratorIpFallback: false },
        keyGenerator: (req) => {
            const rawEmail = req.body?.email;
            const normalized =
                typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
            return normalized ? `acct:${normalized}` : `ip:${ipKeyGenerator(req.ip || req.socket?.remoteAddress || 'unknown')}`;
        },
        message: {
            status: 'error',
            message: 'Too many failed login attempts for this account. Please try again later.',
        },
    });

    return { loginIpRateLimiter, loginAccountRateLimiter };
}

const { loginIpRateLimiter, loginAccountRateLimiter } = createLoginRateLimiters();

function formatAuthUser(user, orgUnitSummary = null) {
    const authorityRank = user.authorityRank ?? getRoleAuthorityRank(user.role);
    const roleOrgScope = user.role?.orgScope || getRoleOrgScope(user.role);
    const orgScope = user.orgScope || roleOrgScope;

    return {
        id: user._id ? user._id.toString() : user.id,
        fullName: user.fullName,
        email: user.email,
        authorityRank,
        orgScope,
        orgUnit: orgUnitSummary ?? user.orgUnit ?? null,
        role: {
            id: user.role._id ? user.role._id.toString() : user.role.id,
            name: user.role.name,
            slug: user.role.slug,
            isSystemRole: Boolean(user.role.isSystemRole),
            authorityRank,
            orgScope: roleOrgScope,
            isActive: user.role.isActive !== false,
        },
        permissions: user.role?.permissions
            ? resolveEffectivePermissions(user.role)
            : Array.isArray(user.permissions)
              ? [...user.permissions]
              : [],
    };
}

router.post('/login', loginIpRateLimiter, loginAccountRateLimiter, async (req, res, next) => {
    try {
        const rawEmail = req.body?.email;
        const rawPassword = req.body?.password;
        const normalizedEmail = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
        const fieldErrors = {};

        if (!normalizedEmail) {
            fieldErrors.email = 'Email address is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            fieldErrors.email = 'Enter a valid email address.';
        }
        if (typeof rawPassword !== 'string' || !rawPassword) {
            fieldErrors.password = 'Password is required.';
        }

        if (Object.keys(fieldErrors).length > 0) {
            return res.status(400).json({
                status: 'error',
                message: Object.values(fieldErrors)[0],
                errors: fieldErrors,
            });
        }

        const user = await User.findOne({ email: normalizedEmail })
            .select('+passwordHash')
            .populate(
                'role',
                'name slug permissions isSystemRole authorityRank orgScope isActive'
            );

        if (!user) {
            void recordAuditEvent({
                req,
                action: 'auth.login_failed',
                targetType: 'System',
                targetLabel: normalizedEmail,
                status: 'denied',
                details: { reason: 'Unknown account' },
            });
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password',
            });
        }

        const isPasswordValid = await user.comparePassword(rawPassword);
        if (!isPasswordValid) {
            void recordAuditEvent({
                req,
                action: 'auth.login_failed',
                targetType: 'User',
                targetId: user._id.toString(),
                targetLabel: user.email,
                status: 'denied',
                details: { reason: 'Invalid password' },
            });
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password',
            });
        }

        if (!user.isActive || !user.role || user.role.isActive === false) {
            return res.status(403).json({
                status: 'error',
                message:
                    user.role?.isActive === false
                        ? 'Your assigned role is currently inactive. Contact an administrator.'
                        : 'Account is inactive. Contact an administrator.',
            });
        }

        let orgUnitSummary = null;
        if (user.orgUnit && mongoose.connection.readyState === 1) {
            const unitDoc = await OrganisationUnit.findById(user.orgUnit)
                .select('name code type parent isActive')
                .lean();
            if (unitDoc) {
                orgUnitSummary = {
                    id: unitDoc._id.toString(),
                    name: unitDoc.name,
                    code: unitDoc.code,
                    type: unitDoc.type,
                    parentId: unitDoc.parent ? unitDoc.parent.toString() : null,
                    isActive: Boolean(unitDoc.isActive),
                };
            }
        }

        const tokenVersion = Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0;
        const token = jwt.sign(
            { sub: user._id.toString(), tv: tokenVersion },
            getJwtSecret(),
            {
                expiresIn: getJwtExpiresIn(),
                algorithm: 'HS256',
            }
        );

        res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

        void recordAuditEvent({
            req,
            actor: {
                id: user._id.toString(),
                fullName: user.fullName,
                email: user.email,
                authorityRank: getRoleAuthorityRank(user.role),
                orgUnit: orgUnitSummary,
                role: user.role,
            },
            action: 'auth.login',
            targetType: 'User',
            targetId: user._id.toString(),
            targetLabel: user.email,
            status: 'success',
        });

        return res.status(200).json({
            status: 'ok',
            user: formatAuthUser(user, orgUnitSummary),
        });
    } catch (err) {
        return next(err);
    }
});

router.post('/logout', async (req, res) => {
    let auditActor = null;
    let targetType = 'System';
    let targetId = '';
    let targetLabel = 'Anonymous or expired session';
    let sessionState = 'anonymous';

    try {
        const token = req.cookies?.[AUTH_COOKIE_NAME];
        if (typeof token === 'string' && token.trim()) {
            const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
            const userId = payload?.sub;
            if (typeof userId === 'string' && mongoose.Types.ObjectId.isValid(userId)) {
                const user = await User.findById(userId)
                    .populate('role', 'name slug authorityRank')
                    .lean();
                if (user) {
                    const dbTokenVersion = Number.isInteger(user.tokenVersion)
                        ? user.tokenVersion
                        : 0;
                    const jwtMatches =
                        Number.isInteger(payload?.tv) &&
                        payload.tv >= 0 &&
                        payload.tv === dbTokenVersion;

                    if (jwtMatches && mongoose.connection.readyState === 1) {
                        await User.updateOne(
                            {
                                _id: user._id,
                                $or: [
                                    { tokenVersion: dbTokenVersion },
                                    ...(dbTokenVersion === 0
                                        ? [{ tokenVersion: { $exists: false } }]
                                        : []),
                                ],
                            },
                            { $inc: { tokenVersion: 1 } }
                        );
                    }

                    auditActor = {
                        id: user._id.toString(),
                        fullName: user.fullName,
                        email: user.email,
                        authorityRank: getRoleAuthorityRank(user.role),
                        orgUnit: user.orgUnit ?? null,
                        role: user.role,
                    };
                    targetType = 'User';
                    targetId = user._id.toString();
                    targetLabel = user.email;
                    sessionState = jwtMatches ? 'authenticated' : 'invalid_or_expired';
                }
            }
        }
    } catch {
        sessionState = 'invalid_or_expired';
    }

    try {
        await recordAuditEvent({
            req,
            actor: auditActor,
            action: 'auth.logout',
            targetType,
            targetId,
            targetLabel,
            orgUnit: auditActor?.orgUnit ?? null,
            status: 'success',
            details: { sessionState },
        });
    } catch {
        // Never allow audit logging failures to block logout
    }

    res.clearCookie(AUTH_COOKIE_NAME, getBaseCookieOptions());

    return res.status(200).json({
        status: 'ok',
        message: 'Logged out successfully',
    });
});

router.get('/me', requireAuth, (req, res) => {
    return res.status(200).json({
        status: 'ok',
        user: {
            id: req.user.id,
            fullName: req.user.fullName,
            email: req.user.email,
            authorityRank: req.user.authorityRank,
            orgScope: req.user.orgScope,
            orgUnit: req.user.orgUnit ?? null,
            role: req.user.role,
            permissions: req.user.permissions,
        },
    });
});

router.post('/change-password', requireAuth, async (req, res, next) => {
    try {
        const currentPassword = req.body?.currentPassword;
        const newPassword = req.body?.newPassword;

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            !currentPassword ||
            !newPassword
        ) {
            const errs = {};
            if (typeof currentPassword !== 'string' || !currentPassword) {
                errs.currentPassword = 'Current password is required.';
            }
            if (typeof newPassword !== 'string' || !newPassword) {
                errs.newPassword = 'New password is required.';
            }
            return res.status(400).json({
                status: 'error',
                message: 'Current password and new password are required',
                errors: errs,
            });
        }

        if (newPassword.length < 12) {
            return res.status(400).json({
                status: 'error',
                message: 'New password must be at least 12 characters long',
                errors: { newPassword: 'New password must be at least 12 characters long.' },
            });
        }

        if (newPassword === currentPassword) {
            return res.status(400).json({
                status: 'error',
                message: 'New password must be different from your current password',
                errors: { newPassword: 'New password must differ from your current password.' },
            });
        }

        const user = await User.findById(req.user.id).select('+passwordHash');
        if (!user || !user.isActive) {
            return res.status(401).json({
                status: 'error',
                message: 'Authentication required',
            });
        }

        const isValid = await user.comparePassword(currentPassword);
        if (!isValid) {
            return res.status(401).json({
                status: 'error',
                message: 'Current password is incorrect',
                errors: { currentPassword: 'Current password is incorrect.' },
            });
        }

        const nextTokenVersion =
            (Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0) + 1;
        user.passwordHash = newPassword;
        user.tokenVersion = nextTokenVersion;
        await user.save();

        const refreshedToken = jwt.sign(
            { sub: user._id.toString(), tv: nextTokenVersion },
            getJwtSecret(),
            {
                expiresIn: getJwtExpiresIn(),
                algorithm: 'HS256',
            }
        );
        res.cookie(AUTH_COOKIE_NAME, refreshedToken, getAuthCookieOptions());

        void recordAuditEvent({
            req,
            action: 'auth.password_changed',
            targetType: 'User',
            targetId: req.user.id,
            targetLabel: req.user.email,
            status: 'success',
        });

        return res.status(200).json({
            status: 'ok',
            message: 'Password updated successfully',
        });
    } catch (err) {
        return next(err);
    }
});

export default router;
