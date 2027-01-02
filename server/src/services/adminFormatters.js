import mongoose from 'mongoose';
import {
    isKnownPermission,
    PLATFORM_ONLY_PERMISSIONS,
} from '../config/permissionRegistry.js';
import { requirePermission } from '../middleware/requirePermission.js';
import OrganisationUnit from '../models/OrganisationUnit.js';
import {
    getRoleAuthorityRank,
    getRoleOrgScope,
    isOrgUnitAccessible,
    isPlatformAdminUser,
    resolveAccessibleOrgIds,
} from '../utils/rbacHierarchy.js';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const VALID_ORG_SCOPES = new Set(['all', 'subtree', 'own', 'specific']);
export const MIN_PASSWORD_LENGTH = 12;

export function formatUserRecord(user, orgUnitMap = new Map()) {
    const rawOrgId = user.orgUnit?._id
        ? user.orgUnit._id.toString()
        : user.orgUnit
            ? user.orgUnit.toString()
            : '';
    const unitDoc = rawOrgId ? orgUnitMap.get(rawOrgId) : null;

    return {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        isActive: Boolean(user.isActive),
        orgScope: user.orgScope || '',
        orgUnit: unitDoc
            ? {
                id: unitDoc._id.toString(),
                name: unitDoc.name,
                code: unitDoc.code,
                type: unitDoc.type,
                isActive: unitDoc.isActive !== false,
            }
            : null,
        role: user.role
            ? {
                id: user.role._id ? user.role._id.toString() : user.role.toString(),
                name: user.role.name ?? 'Unknown Role',
                slug: user.role.slug ?? '',
                isSystemRole: Boolean(user.role.isSystemRole),
                authorityRank: getRoleAuthorityRank(user.role),
                orgScope: getRoleOrgScope(user.role),
                isActive: user.role.isActive !== false,
            }
            : null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}

export function formatRoleRecord(role, userCount = 0) {
    return {
        id: role._id.toString(),
        name: role.name,
        slug: role.slug,
        description: role.description ?? '',
        authorityRank: getRoleAuthorityRank(role),
        orgScope: getRoleOrgScope(role),
        allowedOrgUnits: Array.isArray(role.allowedOrgUnits)
            ? role.allowedOrgUnits.map((id) => id.toString())
            : [],
        permissions: Array.isArray(role.permissions) ? [...role.permissions] : [],
        isSystemRole: Boolean(role.isSystemRole),
        isActive: role.isActive !== false,
        userCount,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
    };
}

export function sanitizePermissionsInput(rawPermissions, callerUser) {
    if (!Array.isArray(rawPermissions)) {
        return { error: 'Permissions must be an array of strings', status: 400 };
    }

    const cleaned = [
        ...new Set(
            rawPermissions
                .filter((p) => typeof p === 'string')
                .map((p) => p.trim())
                .filter(Boolean)
        ),
    ];

    const unknown = cleaned.filter((p) => !isKnownPermission(p));
    if (unknown.length > 0) {
        return {
            status: 400,
            error: `Unknown permission key(s): ${unknown.slice(0, 5).join(', ')}`,
        };
    }

    const callerIsPlatformAdmin = isPlatformAdminUser(callerUser);
    const blocked = cleaned.filter((p) => PLATFORM_ONLY_PERMISSIONS.has(p));
    if (blocked.length > 0 && !callerIsPlatformAdmin) {
        return {
            status: 403,
            error: `Platform-only permissions (${blocked.join(', ')}) cannot be assigned to non-platform roles`,
        };
    }

    if (!callerIsPlatformAdmin) {
        const callerPermSet = new Set(callerUser?.permissions ?? []);
        const unheld = cleaned.filter((p) => !callerPermSet.has(p));
        if (unheld.length > 0) {
            return {
                status: 403,
                error: `You cannot grant permissions you do not hold yourself (${unheld.join(', ')})`,
            };
        }
    }

    return { permissions: cleaned };
}

export async function resolveValidatedOrgScopeInput({
    rawOrgScope,
    rawAllowedOrgUnits,
    callerUser,
    existingAllowedOrgUnits = [],
}) {
    const orgScope =
        typeof rawOrgScope === 'string' && VALID_ORG_SCOPES.has(rawOrgScope.trim())
            ? rawOrgScope.trim()
            : 'own';

    if (orgScope === 'all' && !isPlatformAdminUser(callerUser) && callerUser.orgScope !== 'all') {
        return {
            status: 403,
            error: 'You cannot assign district-wide org scope outside your authority',
            field: 'orgScope',
        };
    }

    const rawUnitIds = Array.isArray(rawAllowedOrgUnits)
        ? [...new Set(rawAllowedOrgUnits.filter((id) => typeof id === 'string' && id.trim()))]
        : [];

    for (const unitId of rawUnitIds) {
        if (!mongoose.Types.ObjectId.isValid(unitId)) {
            return {
                status: 400,
                error: 'Invalid organisation unit ID selected for role scope',
                field: 'allowedOrgUnits',
            };
        }
    }

    if (rawUnitIds.length > 0 && mongoose.connection.readyState === 1) {
        const allUnits = await OrganisationUnit.find({}, '_id parent isActive').lean();
        const unitMap = new Map(allUnits.map((u) => [u._id.toString(), u]));
        const accessibleIds = resolveAccessibleOrgIds(callerUser, allUnits);
        const existingSet = new Set(existingAllowedOrgUnits);

        for (const unitId of rawUnitIds) {
            const unitDoc = unitMap.get(unitId);
            if (!unitDoc) {
                return {
                    status: 400,
                    error: 'One or more selected organisation units do not exist',
                    field: 'allowedOrgUnits',
                };
            }
            if (!isOrgUnitAccessible(accessibleIds, unitId)) {
                return {
                    status: 403,
                    error: 'Cross-organisation assignment rejected: unit is outside your scope',
                    field: 'allowedOrgUnits',
                };
            }
            if (unitDoc.isActive === false && !existingSet.has(unitId)) {
                return {
                    status: 400,
                    error: 'Cannot assign an inactive organisation unit to role scope',
                    field: 'allowedOrgUnits',
                };
            }
        }
    }

    return { orgScope, allowedOrgUnits: rawUnitIds };
}

export function checkUserPatchPermissions(req, res, next) {
    const hasHideChange = req.body?.isActive !== undefined;
    const hasFieldChange =
        req.body?.fullName !== undefined ||
        req.body?.email !== undefined ||
        req.body?.roleId !== undefined ||
        req.body?.orgUnitId !== undefined ||
        (typeof req.body?.password === 'string' && req.body.password.length > 0);

    const required = [];
    if (hasHideChange) required.push('users.hide');
    if (hasFieldChange || !hasHideChange) required.push('users.edit');

    let idx = 0;
    const step = (err) => {
        if (err) return next(err);
        if (idx >= required.length) return next();
        return requirePermission(required[idx++])(req, res, step);
    };
    return step();
}
