import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { AUTH_COOKIE_NAME, getJwtSecret } from '../config/auth.js';
import OrganisationUnit from '../models/OrganisationUnit.js';
import User from '../models/User.js';
import {
    getRoleAuthorityRank,
    getRoleOrgScope,
    resolveEffectivePermissions,
} from '../utils/rbacHierarchy.js';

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
            .populate(
                'role',
                'name slug permissions isSystemRole authorityRank orgScope allowedOrgUnits isActive'
            )
            .lean();

        if (!user || !user.role) {
            return res.status(401).json({
                status: 'error',
                message: 'Authentication required',
            });
        }

        const dbTokenVersion = Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0;
        const jwtTokenVersion = payload?.tv;
        if (
            !Number.isInteger(jwtTokenVersion) ||
            jwtTokenVersion < 0 ||
            jwtTokenVersion !== dbTokenVersion
        ) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid or expired authentication session',
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                status: 'error',
                message: 'Account is inactive',
            });
        }

        if (user.role.isActive === false) {
            return res.status(403).json({
                status: 'error',
                message: 'Assigned role is currently inactive',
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

        const authorityRank = getRoleAuthorityRank(user.role);
        const roleOrgScope = getRoleOrgScope(user.role);
        const orgScope = user.orgScope || roleOrgScope;

        req.user = {
            id: user._id.toString(),
            fullName: user.fullName,
            email: user.email,
            isActive: user.isActive,
            authorityRank,
            orgScope,
            orgUnit: orgUnitSummary,
            allowedOrgUnits: Array.isArray(user.role.allowedOrgUnits)
                ? user.role.allowedOrgUnits.map((id) => id.toString())
                : [],
            role: {
                id: user.role._id.toString(),
                name: user.role.name,
                slug: user.role.slug,
                isSystemRole: Boolean(user.role.isSystemRole),
                authorityRank,
                orgScope: roleOrgScope,
                isActive: user.role.isActive !== false,
            },
            permissions: resolveEffectivePermissions(user.role),
        };

        return next();
    } catch (err) {
        return next(err);
    }
}
