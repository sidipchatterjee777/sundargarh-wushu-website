import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import {
    AUTH_COOKIE_NAME,
    getAuthCookieOptions,
    getBaseCookieOptions,
    getJwtExpiresIn,
    getJwtSecret,
} from '../config/auth.js';
import { requireAuth } from '../middleware/requireAuth.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
const router = Router();

const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        status: 'error',
        message: 'Too many login attempts. Please try again later.',
    },
});

function formatAuthUser(user) {
    return {
        id: user._id ? user._id.toString() : user.id,
        fullName: user.fullName,
        email: user.email,
        role: {
            id: user.role._id ? user.role._id.toString() : user.role.id,
            name: user.role.name,
            slug: user.role.slug,
            isSystemRole: Boolean(user.role.isSystemRole),
        },
        permissions: Array.isArray(user.role?.permissions)
            ? [...user.role.permissions]
            : Array.isArray(user.permissions)
                ? [...user.permissions]
                : [],
    };
}

router.post('/login', loginRateLimiter, async (req, res, next) => {
    try {
        const rawEmail = req.body?.email;
        const rawPassword = req.body?.password;

        if (
            typeof rawEmail !== 'string' ||
            typeof rawPassword !== 'string' ||
            !rawEmail.trim() ||
            !rawPassword
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Email and password are required',
            });
        }

        const normalizedEmail = rawEmail.trim().toLowerCase();

        const user = await User.findOne({ email: normalizedEmail })
            .select('+passwordHash')
            .populate('role', 'name slug permissions isSystemRole');

        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password',
            });
        }

        const isPasswordValid = await user.comparePassword(rawPassword);
        if (!isPasswordValid) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password',
            });
        }

        if (!user.isActive || !user.role) {
            return res.status(403).json({
                status: 'error',
                message: 'Account is inactive. Contact an administrator.',
            });
        }

        const token = jwt.sign({ sub: user._id.toString() }, getJwtSecret(), {
            expiresIn: getJwtExpiresIn(),
            algorithm: 'HS256',
        });

        res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

        return res.status(200).json({
            status: 'ok',
            user: formatAuthUser(user),
        });
    } catch (err) {
        return next(err);
    }
});

router.post('/logout', (req, res) => {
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
            return res.status(400).json({
                status: 'error',
                message: 'Current password and new password are required',
            });
        }

        if (newPassword.length < 12) {
            return res.status(400).json({
                status: 'error',
                message: 'New password must be at least 12 characters long',
            });
        }

        if (newPassword === currentPassword) {
            return res.status(400).json({
                status: 'error',
                message: 'New password must be different from your current password',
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
            });
        }

        user.passwordHash = newPassword;
        await user.save();

        return res.status(200).json({
            status: 'ok',
            message: 'Password updated successfully',
        });
    } catch (err) {
        return next(err);
    }
});

export default router;
