import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { AUTH_COOKIE_NAME, getJwtSecret } from '../config/auth.js';
import User from '../models/User.js';

export async function requireAuth(req, res, next) {
    try {
        const token = req.cookies?.[AUTH_COOKIE_NAME];
        if (typeof token !== 'string' || !token.trim()) {
            return res.status(401).json({
                status: 'error',
                message: 'Authentication required',
            });
        }

        let payload;
        try {
            payload = jwt.verify(token, getJwtSecret(), {
                algorithms: ['HS256'],
            });
        } catch (err) {
            if (
                err?.name === 'JsonWebTokenError' ||
                err?.name === 'TokenExpiredError' ||
                err?.name === 'NotBeforeError'
            ) {
                return res.status(401).json({
                    status: 'error',
                    message: 'Invalid or expired authentication session',
                });
            }
            throw err;
        }

        const userId = payload?.sub;
        if (typeof userId !== 'string' || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid authentication session',
            });
        }

        const user = await User.findById(userId)
            .populate('role', 'name slug permissions isSystemRole')
            .lean();

        if (!user || !user.role) {
            return res.status(401).json({
                status: 'error',
                message: 'Authentication required',
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                status: 'error',
                message: 'Account is inactive',
            });
        }

        req.user = {
            id: user._id.toString(),
            fullName: user.fullName,
            email: user.email,
            isActive: user.isActive,
            role: {
                id: user.role._id.toString(),
                name: user.role.name,
                slug: user.role.slug,
                isSystemRole: Boolean(user.role.isSystemRole),
            },
            permissions: Array.isArray(user.role.permissions)
                ? [...user.role.permissions]
                : [],
        };

        return next();
    } catch (err) {
        return next(err);
    }
}
