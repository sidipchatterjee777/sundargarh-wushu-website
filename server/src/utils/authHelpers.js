import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import {
    getRoleAuthorityRank,
    getRoleOrgScope,
    resolveEffectivePermissions,
} from './rbacHierarchy.js';

export const LOGIN_WINDOW_MS = 15 * 60 * 1000;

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
            return normalized
                ? `acct:${normalized}`
                : `ip:${ipKeyGenerator(req.ip || req.socket?.remoteAddress || 'unknown')}`;
        },
        message: {
            status: 'error',
            message: 'Too many failed login attempts for this account. Please try again later.',
        },
    });

    return { loginIpRateLimiter, loginAccountRateLimiter };
}

export function formatAuthUser(user, orgUnitSummary = null) {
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
