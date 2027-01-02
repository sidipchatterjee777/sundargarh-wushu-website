import { Router } from 'express';
import mongoose from 'mongoose';
import {
    getPermissionRegistryPayload,
    isKnownPermission,
    PLATFORM_ONLY_PERMISSIONS,
} from '../config/permissionRegistry.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireAnyPermission, requirePermission } from '../middleware/requirePermission.js';
import OrganisationUnit from '../models/OrganisationUnit.js';
import Role from '../models/Role.js';
import User from '../models/User.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import {
    applyUserFieldVisibility,
    callerHasPermission,
    canActOnRole,
    canCallerAccessRole,
    canCallerManageUser,
    findMissingDelegationPermissions,
    getCallerRank,
    getRoleAuthorityRank,
    getRoleOrgScope,
    isOrgUnitAccessible,
    isPlatformAdminUser,
    resolveAccessibleOrgIds,
} from '../utils/rbacHierarchy.js';

const router = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_ORG_SCOPES = new Set(['all', 'subtree', 'own', 'specific']);
const MIN_PASSWORD_LENGTH = 12;

router.use(requireAuth);

function formatUserRecord(user, orgUnitMap = new Map()) {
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

function formatRoleRecord(role, userCount = 0) {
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

function sanitizePermissionsInput(rawPermissions, callerUser) {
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

async function resolveValidatedOrgScopeInput({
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

function checkUserPatchPermissions(req, res, next) {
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

/* -------------------------------------------------------------------------- */
/* Permission Registry (`roles.*` or `users.view`)                            */
/* -------------------------------------------------------------------------- */

router.get(
    '/permissions/registry',
    requireAnyPermission(['roles.view', 'roles.create', 'roles.edit', 'users.view']),
    (_req, res) => {
        return res.status(200).json({
            status: 'ok',
            ...getPermissionRegistryPayload(),
        });
    }
);

/* -------------------------------------------------------------------------- */
/* Roles Management (`roles.*`)                                               */
/* -------------------------------------------------------------------------- */

router.get('/roles', requirePermission('roles.view'), async (req, res, next) => {
    try {
        const search =
            typeof req.query?.q === 'string' ? req.query.q.trim().toLowerCase() : '';

        const [roles, userCounts] = await Promise.all([
            Role.find().sort({ authorityRank: -1, isSystemRole: -1, name: 1 }).lean(),
            User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
        ]);

        const countMap = new Map(
            userCounts
                .filter((entry) => entry._id)
                .map((entry) => [entry._id.toString(), entry.count])
        );

        const visibleRoles = roles
            .filter((role) => canCallerAccessRole(req.user, role))
            .filter((role) => {
                if (!search) return true;
                return (
                    role.name?.toLowerCase().includes(search) ||
                    role.slug?.toLowerCase().includes(search) ||
                    role.description?.toLowerCase().includes(search)
                );
            });

        return res.status(200).json({
            status: 'ok',
            roles: visibleRoles.map((role) =>
                formatRoleRecord(role, countMap.get(role._id.toString()) ?? 0)
            ),
        });
    } catch (err) {
        return next(err);
    }
});

router.post('/roles', requirePermission('roles.create'), async (req, res, next) => {
    try {
        const rawName = req.body?.name;
        const rawSlug = req.body?.slug;
        const rawDescription = req.body?.description;
        const rawPermissions = req.body?.permissions ?? [];
        const rawRank = req.body?.authorityRank ?? 30;

        const errors = {};
        if (typeof rawName !== 'string' || !rawName.trim()) {
            errors.name = 'Role name is required';
        }

        const name = typeof rawName === 'string' ? rawName.trim() : '';
        const slugSource = typeof rawSlug === 'string' && rawSlug.trim() ? rawSlug : name;
        const slug = slugSource
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');

        if (name && (!slug || !SLUG_PATTERN.test(slug))) {
            errors.slug = 'Role slug must contain lowercase letters, numbers, or hyphens';
        }

        const parsedRank = Number(rawRank);
        if (!Number.isInteger(parsedRank) || parsedRank < 1 || parsedRank > 99) {
            errors.authorityRank = 'Authority rank must be an integer between 1 and 99';
        }

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                status: 'error',
                message: Object.values(errors)[0],
                errors,
            });
        }

        const callerRank = getCallerRank(req.user);
        if (!isPlatformAdminUser(req.user) && parsedRank >= callerRank) {
            void recordAuditEvent({
                req,
                action: 'role.create_denied',
                targetType: 'Role',
                targetLabel: name,
                status: 'denied',
                details: { attemptedRank: parsedRank, callerRank },
            });
            return res.status(403).json({
                status: 'error',
                message: `Authority rank (${parsedRank}) must be strictly lower than your own rank (${callerRank})`,
                errors: {
                    authorityRank: `Rank must be lower than your rank (${callerRank})`,
                },
            });
        }

        const orgResult = await resolveValidatedOrgScopeInput({
            rawOrgScope: req.body?.orgScope,
            rawAllowedOrgUnits: req.body?.allowedOrgUnits,
            callerUser: req.user,
        });
        if (orgResult.error) {
            return res.status(orgResult.status || 400).json({
                status: 'error',
                message: orgResult.error,
                errors: { [orgResult.field || 'orgScope']: orgResult.error },
            });
        }

        const permResult = sanitizePermissionsInput(rawPermissions, req.user);
        if (permResult.error) {
            return res.status(permResult.status || 400).json({
                status: 'error',
                message: permResult.error,
                errors: { permissions: permResult.error },
            });
        }

        const duplicate = await Role.exists({ $or: [{ slug }, { name }] });
        if (duplicate) {
            return res.status(409).json({
                status: 'error',
                message: 'A role with this name or slug already exists',
                errors: { name: 'Role name or slug is already in use' },
            });
        }

        const created = await Role.create({
            name,
            slug,
            description: typeof rawDescription === 'string' ? rawDescription.trim() : '',
            authorityRank: parsedRank,
            orgScope: orgResult.orgScope,
            allowedOrgUnits: orgResult.allowedOrgUnits,
            permissions: permResult.permissions,
            isSystemRole: false,
            isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true,
            createdBy: req.user.id,
            updatedBy: req.user.id,
        });

        void recordAuditEvent({
            req,
            action: 'role.created',
            targetType: 'Role',
            targetId: created._id.toString(),
            targetLabel: `${created.name} (${created.slug})`,
            details: {
                authorityRank: created.authorityRank,
                orgScope: created.orgScope,
                permissionsCount: created.permissions.length,
            },
        });

        return res.status(201).json({
            status: 'ok',
            role: formatRoleRecord(created, 0),
        });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'A role with this name or slug already exists',
                errors: { name: 'Role name or slug already exists' },
            });
        }
        return next(err);
    }
});

router.patch('/roles/:id', requireAnyPermission(['roles.edit', 'roles.activate']), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid role ID' });
        }

        const hasStatusOnly =
            req.body?.isActive !== undefined &&
            req.body?.name === undefined &&
            req.body?.description === undefined &&
            req.body?.permissions === undefined &&
            req.body?.authorityRank === undefined &&
            req.body?.orgScope === undefined &&
            req.body?.allowedOrgUnits === undefined;

        const neededPerm = hasStatusOnly ? 'roles.activate' : 'roles.edit';
        if (
            !callerHasPermission(req.user, neededPerm) &&
            !(hasStatusOnly && callerHasPermission(req.user, 'roles.edit'))
        ) {
            return res.status(403).json({
                status: 'error',
                message: 'Forbidden: insufficient permissions',
            });
        }

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({ status: 'error', message: 'Role not found' });
        }

        if (!canCallerAccessRole(req.user, role)) {
            void recordAuditEvent({
                req,
                action: 'role.edit_denied',
                targetType: 'Role',
                targetId: role._id.toString(),
                targetLabel: role.name,
                status: 'denied',
                details: { reason: 'Target role authority rank >= caller rank' },
            });
            return res.status(403).json({
                status: 'error',
                message: 'You cannot modify a role at or above your authority rank',
            });
        }

        if (!canActOnRole(req.user, role)) {
            const missing = findMissingDelegationPermissions(req.user, role);
            void recordAuditEvent({
                req,
                action: 'role.edit_denied',
                targetType: 'Role',
                targetId: role._id.toString(),
                targetLabel: role.name,
                status: 'denied',
                details: {
                    reason: 'Target role holds permissions caller lacks',
                    missingCount: missing.length,
                },
            });
            return res.status(403).json({
                status: 'error',
                message:
                    'You cannot modify a role that grants permissions you do not hold yourself',
            });
        }

        if (role.isSystemRole && req.body?.permissions !== undefined) {
            return res.status(400).json({
                status: 'error',
                message:
                    'System role permissions are locked to preserve SDWA RBAC policy; create a custom role instead',
                errors: { permissions: 'System role permissions cannot be modified' },
            });
        }

        if (role.slug === 'platform-admin' && req.body?.isActive === false) {
            return res.status(400).json({
                status: 'error',
                message: 'Platform Admin system role cannot be deactivated',
            });
        }

        if (role.isSystemRole && !isPlatformAdminUser(req.user)) {
            return res.status(403).json({
                status: 'error',
                message: 'Only Platform Admin can modify system role settings',
            });
        }

        const previousValue = {
            name: role.name,
            description: role.description ?? '',
            authorityRank: getRoleAuthorityRank(role),
            orgScope: getRoleOrgScope(role),
            allowedOrgUnits: Array.isArray(role.allowedOrgUnits)
                ? role.allowedOrgUnits.map((x) => x.toString())
                : [],
            isActive: role.isActive !== false,
            permissionsCount: (role.permissions ?? []).length,
        };
        const prevPermissions = new Set(role.permissions ?? []);

        if (typeof req.body?.description === 'string') {
            role.description = req.body.description.trim();
        }

        if (req.body?.isActive !== undefined) {
            role.isActive = Boolean(req.body.isActive);
        }

        if (!role.isSystemRole) {
            if (req.body?.name !== undefined) {
                if (typeof req.body.name !== 'string' || !req.body.name.trim()) {
                    return res.status(400).json({
                        status: 'error',
                        message: 'Role name cannot be empty',
                        errors: { name: 'Role name is required' },
                    });
                }
                role.name = req.body.name.trim();
            }

            if (req.body?.authorityRank !== undefined) {
                const parsedRank = Number(req.body.authorityRank);
                if (!Number.isInteger(parsedRank) || parsedRank < 1 || parsedRank > 99) {
                    return res.status(400).json({
                        status: 'error',
                        message: 'Authority rank must be an integer between 1 and 99',
                        errors: { authorityRank: 'Rank must be between 1 and 99' },
                    });
                }
                const callerRank = getCallerRank(req.user);
                if (!isPlatformAdminUser(req.user) && parsedRank >= callerRank) {
                    return res.status(403).json({
                        status: 'error',
                        message: `Authority rank (${parsedRank}) must remain below your own rank (${callerRank})`,
                        errors: {
                            authorityRank: `Rank must be lower than your rank (${callerRank})`,
                        },
                    });
                }
                role.authorityRank = parsedRank;
            }

            if (req.body?.orgScope !== undefined || req.body?.allowedOrgUnits !== undefined) {
                const existingOrgUnits = Array.isArray(role.allowedOrgUnits)
                    ? role.allowedOrgUnits.map((x) => x.toString())
                    : [];
                const orgResult = await resolveValidatedOrgScopeInput({
                    rawOrgScope: req.body?.orgScope ?? role.orgScope,
                    rawAllowedOrgUnits: req.body?.allowedOrgUnits ?? existingOrgUnits,
                    callerUser: req.user,
                    existingAllowedOrgUnits: existingOrgUnits,
                });
                if (orgResult.error) {
                    return res.status(orgResult.status || 400).json({
                        status: 'error',
                        message: orgResult.error,
                        errors: { [orgResult.field || 'orgScope']: orgResult.error },
                    });
                }
                role.orgScope = orgResult.orgScope;
                role.allowedOrgUnits = orgResult.allowedOrgUnits;
            }

            if (req.body?.permissions !== undefined) {
                const permResult = sanitizePermissionsInput(req.body.permissions, req.user);
                if (permResult.error) {
                    return res.status(permResult.status || 400).json({
                        status: 'error',
                        message: permResult.error,
                        errors: { permissions: permResult.error },
                    });
                }
                role.permissions = permResult.permissions;
            }
        }

        role.updatedBy = req.user.id;
        await role.save();
        const userCount = await User.countDocuments({ role: role._id });

        const nextPermissions = new Set(role.permissions ?? []);
        const granted = [...nextPermissions].filter((p) => !prevPermissions.has(p));
        const revoked = [...prevPermissions].filter((p) => !nextPermissions.has(p));

        void recordAuditEvent({
            req,
            action: hasStatusOnly ? 'role.toggled' : 'role.updated',
            targetType: 'Role',
            targetId: role._id.toString(),
            targetLabel: `${role.name} (${role.slug})`,
            details: {
                previousValue,
                newValue: {
                    name: role.name,
                    description: role.description ?? '',
                    authorityRank: getRoleAuthorityRank(role),
                    orgScope: getRoleOrgScope(role),
                    allowedOrgUnits: Array.isArray(role.allowedOrgUnits)
                        ? role.allowedOrgUnits.map((x) => x.toString())
                        : [],
                    isActive: role.isActive !== false,
                    permissionsCount: (role.permissions ?? []).length,
                },
                grantedCount: granted.length,
                revokedCount: revoked.length,
                granted: granted.slice(0, 25),
                revoked: revoked.slice(0, 25),
            },
        });

        return res.status(200).json({
            status: 'ok',
            role: formatRoleRecord(role, userCount),
        });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'A role with this name already exists',
                errors: { name: 'Role name already exists' },
            });
        }
        return next(err);
    }
});

router.post(
    '/roles/:id/reassign-and-delete',
    requirePermission('roles.delete'),
    requirePermission('users.edit'),
    async (req, res, next) => {
        try {
            const { id } = req.params;
            const replacementRoleId =
                typeof req.body?.replacementRoleId === 'string'
                    ? req.body.replacementRoleId.trim()
                    : '';

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({ status: 'error', message: 'Invalid role ID' });
            }
            if (!replacementRoleId || !mongoose.Types.ObjectId.isValid(replacementRoleId)) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Select a valid replacement role before deleting',
                    errors: { replacementRoleId: 'Select a valid replacement role' },
                });
            }
            if (replacementRoleId === id) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Replacement role must be different from the role being deleted',
                    errors: { replacementRoleId: 'Choose a different replacement role' },
                });
            }

            const [role, replacementRole] = await Promise.all([
                Role.findById(id),
                Role.findById(replacementRoleId).lean(),
            ]);

            if (!role) {
                return res.status(404).json({ status: 'error', message: 'Role not found' });
            }
            if (role.isSystemRole) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Critical system roles cannot be deleted',
                });
            }
            if (!canCallerAccessRole(req.user, role)) {
                return res.status(403).json({
                    status: 'error',
                    message: 'You cannot delete a role at or above your authority rank',
                });
            }
            if (!canActOnRole(req.user, role)) {
                return res.status(403).json({
                    status: 'error',
                    message:
                        'You cannot reassign or delete a role that grants permissions you do not hold yourself',
                });
            }
            if (!replacementRole || replacementRole.isActive === false) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Selected replacement role is missing or inactive',
                    errors: { replacementRoleId: 'Replacement role must exist and be active' },
                });
            }
            if (!canCallerAccessRole(req.user, replacementRole)) {
                return res.status(403).json({
                    status: 'error',
                    message: 'Replacement role must remain strictly below your authority rank',
                    errors: { replacementRoleId: 'Replacement role exceeds or equals your authority' },
                });
            }
            if (!canActOnRole(req.user, replacementRole)) {
                return res.status(403).json({
                    status: 'error',
                    message:
                        'Replacement role grants permissions you do not hold yourself',
                    errors: {
                        replacementRoleId:
                            'Replacement role contains permissions outside your authority',
                    },
                });
            }

            const assignedCount = await User.countDocuments({ role: role._id });
            if (assignedCount > 0) {
                await User.updateMany(
                    { role: role._id },
                    { $set: { role: replacementRole._id } }
                );
            }

            await role.deleteOne();

            void recordAuditEvent({
                req,
                action: 'role.reassigned_and_deleted',
                targetType: 'Role',
                targetId: id,
                targetLabel: `${role.name} (${role.slug})`,
                details: {
                    previousValue: {
                        roleName: role.name,
                        roleSlug: role.slug,
                        assignedUsersCount: assignedCount,
                    },
                    newValue: {
                        deleted: true,
                        reassignedToRoleId: replacementRole._id.toString(),
                        reassignedToRoleName: replacementRole.name,
                    },
                },
            });

            return res.status(200).json({
                status: 'ok',
                reassignedCount: assignedCount,
                message: `Reassigned ${assignedCount} user(s) to "${replacementRole.name}" and deleted "${role.name}".`,
            });
        } catch (err) {
            return next(err);
        }
    }
);

router.delete('/roles/:id', requirePermission('roles.delete'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid role ID' });
        }

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({ status: 'error', message: 'Role not found' });
        }

        if (!canCallerAccessRole(req.user, role)) {
            void recordAuditEvent({
                req,
                action: 'role.delete_denied',
                targetType: 'Role',
                targetId: id,
                targetLabel: role.name,
                status: 'denied',
                details: { reason: 'Target role rank >= caller rank' },
            });
            return res.status(403).json({
                status: 'error',
                message: 'You cannot delete a role at or above your authority rank',
            });
        }

        if (!canActOnRole(req.user, role)) {
            return res.status(403).json({
                status: 'error',
                message:
                    'You cannot delete a role that grants permissions you do not hold yourself',
            });
        }

        if (role.isSystemRole) {
            return res.status(400).json({
                status: 'error',
                message: 'Critical system roles cannot be deleted',
            });
        }

        const assignedUsers = await User.countDocuments({ role: role._id });
        if (assignedUsers > 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Reassign users from this role before deleting it',
            });
        }

        await role.deleteOne();
        void recordAuditEvent({
            req,
            action: 'role.deleted',
            targetType: 'Role',
            targetId: id,
            targetLabel: `${role.name} (${role.slug})`,
        });

        return res.status(200).json({
            status: 'ok',
            message: 'Role deleted successfully',
        });
    } catch (err) {
        return next(err);
    }
});

/* -------------------------------------------------------------------------- */
/* Users Management (`users.*`)                                               */
/* -------------------------------------------------------------------------- */

router.get(
    '/users',
    requireAnyPermission(['users.view', 'users.view_own_unit', 'users.view_below_units']),
    async (req, res, next) => {
        try {
            const search =
                typeof req.query?.q === 'string' ? req.query.q.trim().toLowerCase() : '';

            const users = await User.find()
                .select('-passwordHash')
                .populate('role', 'name slug isSystemRole authorityRank orgScope isActive')
                .sort({ createdAt: -1 })
                .lean();

            const allUnits =
                mongoose.connection.readyState === 1
                    ? await OrganisationUnit.find({}, '_id name code type parent isActive').lean()
                    : [];
            const orgUnitMap = new Map(allUnits.map((u) => [u._id.toString(), u]));
            const accessibleOrgIds = resolveAccessibleOrgIds(req.user, allUnits);

            // Narrow unit visibility further if caller only holds own-unit scope permission
            const callerOwnUnitId = req.user.orgUnit?.id ?? null;
            const onlyOwnUnit =
                !isPlatformAdminUser(req.user) &&
                callerHasPermission(req.user, 'users.view_own_unit') &&
                !callerHasPermission(req.user, 'users.view') &&
                !callerHasPermission(req.user, 'users.view_below_units');

            const visibleUsers = users
                .filter((u) => canCallerManageUser(req.user, u))
                .filter((u) => {
                    if (isPlatformAdminUser(req.user)) return true;
                    if (onlyOwnUnit) {
                        return Boolean(callerOwnUnitId && u.orgUnit?.toString() === callerOwnUnitId);
                    }
                    if (accessibleOrgIds === null) return true;
                    return isOrgUnitAccessible(accessibleOrgIds, u.orgUnit);
                })
                .map((u) => applyUserFieldVisibility(formatUserRecord(u, orgUnitMap), req.user))
                .filter((u) => {
                    if (!search) return true;
                    const emailMatch =
                        u.email !== '[Restricted]' && u.email.toLowerCase().includes(search);
                    return (
                        u.fullName.toLowerCase().includes(search) ||
                        emailMatch ||
                        (u.role?.name ?? '').toLowerCase().includes(search) ||
                        (u.orgUnit?.name ?? '').toLowerCase().includes(search)
                    );
                });

            return res.status(200).json({
                status: 'ok',
                users: visibleUsers,
            });
        } catch (err) {
            return next(err);
        }
    }
);

router.post('/users', requirePermission('users.create'), async (req, res, next) => {
    try {
        const rawFullName = req.body?.fullName;
        const rawEmail = req.body?.email;
        const rawPassword = req.body?.password;
        const rawRoleId = req.body?.roleId;
        const rawOrgUnitId = typeof req.body?.orgUnitId === 'string' ? req.body.orgUnitId.trim() : '';
        const isActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true;

        const errors = {};
        if (typeof rawFullName !== 'string' || !rawFullName.trim()) {
            errors.fullName = 'Full name is required';
        }
        const normalizedEmail = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
        if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
            errors.email = 'A valid email address is required';
        }
        if (typeof rawPassword !== 'string' || rawPassword.length < MIN_PASSWORD_LENGTH) {
            errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`;
        }
        if (typeof rawRoleId !== 'string' || !mongoose.Types.ObjectId.isValid(rawRoleId)) {
            errors.roleId = 'A valid role must be selected';
        }
        if (rawOrgUnitId && !mongoose.Types.ObjectId.isValid(rawOrgUnitId)) {
            errors.orgUnitId = 'Invalid organisation unit selected';
        }

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                status: 'error',
                message: Object.values(errors)[0],
                errors,
            });
        }

        const [roleDoc, existingEmail, allUnits] = await Promise.all([
            Role.findById(rawRoleId).lean(),
            User.exists({ email: normalizedEmail }),
            mongoose.connection.readyState === 1
                ? OrganisationUnit.find({}, '_id name code type parent isActive').lean()
                : Promise.resolve([]),
        ]);

        if (!roleDoc || roleDoc.isActive === false) {
            return res.status(400).json({
                status: 'error',
                message: !roleDoc
                    ? 'Selected role does not exist'
                    : 'Cannot assign an inactive role',
                errors: { roleId: !roleDoc ? 'Role does not exist' : 'Selected role is inactive' },
            });
        }

        if (!canCallerAccessRole(req.user, roleDoc)) {
            void recordAuditEvent({
                req,
                action: 'user.create_denied',
                targetType: 'User',
                targetLabel: normalizedEmail,
                status: 'denied',
                details: { reason: 'Attempted to assign equal or higher authority role', roleSlug: roleDoc.slug },
            });
            return res.status(403).json({
                status: 'error',
                message: 'You can only assign roles strictly below your authority rank',
                errors: { roleId: 'Role exceeds or equals your authority rank' },
            });
        }

        if (!canActOnRole(req.user, roleDoc)) {
            const missing = findMissingDelegationPermissions(req.user, roleDoc);
            void recordAuditEvent({
                req,
                action: 'user.create_denied',
                targetType: 'User',
                targetLabel: normalizedEmail,
                status: 'denied',
                details: {
                    reason: 'Attempted indirect permission escalation via role assignment',
                    roleSlug: roleDoc.slug,
                    missingCount: missing.length,
                },
            });
            return res.status(403).json({
                status: 'error',
                message:
                    'You cannot assign a role that grants permissions you do not hold yourself',
                errors: { roleId: 'Role contains permissions you do not hold' },
            });
        }

        if (
            !isPlatformAdminUser(req.user) &&
            !callerHasPermission(req.user, 'users.field.role.assign') &&
            !callerHasPermission(req.user, 'roles.assign')
        ) {
            return res.status(403).json({
                status: 'error',
                message: 'Missing permission to assign roles (users.field.role.assign)',
                errors: { roleId: 'Role assignment permission missing' },
            });
        }

        const canAssignOrg =
            isPlatformAdminUser(req.user) ||
            callerHasPermission(req.user, 'users.field.org.assign') ||
            callerHasPermission(req.user, 'orgunits.assign');

        const accessibleOrgIds = resolveAccessibleOrgIds(req.user, allUnits);
        const orgUnitMap = new Map(allUnits.map((u) => [u._id.toString(), u]));
        const callerUnitId = req.user.orgUnit?.id?.toString() ?? '';

        let defaultOrgUnitId;
        let inactiveDefaultDetected = false;
        if (accessibleOrgIds === null) {
            if (callerUnitId && orgUnitMap.has(callerUnitId)) {
                if (orgUnitMap.get(callerUnitId)?.isActive === false) {
                    inactiveDefaultDetected = true;
                } else {
                    defaultOrgUnitId = callerUnitId;
                }
            } else {
                defaultOrgUnitId = null;
            }
        } else if (callerUnitId && accessibleOrgIds.has(callerUnitId) && orgUnitMap.has(callerUnitId)) {
            if (orgUnitMap.get(callerUnitId)?.isActive === false) {
                inactiveDefaultDetected = true;
            } else {
                defaultOrgUnitId = callerUnitId;
            }
        } else if (accessibleOrgIds.size === 1) {
            const [onlyUnitId] = accessibleOrgIds;
            const onlyUnitDoc = orgUnitMap.get(onlyUnitId);
            if (onlyUnitDoc) {
                if (onlyUnitDoc.isActive === false) {
                    inactiveDefaultDetected = true;
                } else {
                    defaultOrgUnitId = onlyUnitId;
                }
            }
        }

        let assignedOrgUnitId = null;
        if (rawOrgUnitId) {
            const targetUnitDoc = orgUnitMap.get(rawOrgUnitId);
            if (!targetUnitDoc) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Selected organisation unit does not exist',
                    errors: { orgUnitId: 'Organisation unit not found' },
                });
            }
            if (!isOrgUnitAccessible(accessibleOrgIds, rawOrgUnitId)) {
                void recordAuditEvent({
                    req,
                    action: 'user.create_denied',
                    targetType: 'User',
                    targetLabel: normalizedEmail,
                    status: 'denied',
                    details: { reason: 'Cross-organisation user create attempt', orgUnitId: rawOrgUnitId },
                });
                return res.status(403).json({
                    status: 'error',
                    message: 'You cannot assign accounts to an organisation unit outside your scope',
                    errors: { orgUnitId: 'Organisation unit is outside your scope' },
                });
            }
            if (!canAssignOrg && rawOrgUnitId !== (defaultOrgUnitId ?? '')) {
                if (inactiveDefaultDetected && rawOrgUnitId === callerUnitId) {
                    void recordAuditEvent({
                        req,
                        action: 'user.create_denied',
                        targetType: 'User',
                        targetLabel: normalizedEmail,
                        status: 'denied',
                        details: { reason: 'Assigned default organisation unit is inactive', orgUnitId: rawOrgUnitId },
                    });
                    return res.status(400).json({
                        status: 'error',
                        message: 'Your assigned organisation unit is currently inactive and cannot accept new accounts',
                        errors: { orgUnitId: 'Assigned organisation unit is currently inactive' },
                    });
                }
                void recordAuditEvent({
                    req,
                    action: 'user.create_denied',
                    targetType: 'User',
                    targetLabel: normalizedEmail,
                    status: 'denied',
                    details: {
                        reason: 'Missing users.field.org.assign permission',
                        orgUnitId: rawOrgUnitId,
                    },
                });
                return res.status(403).json({
                    status: 'error',
                    message: 'Missing field permission: users.field.org.assign',
                    errors: {
                        orgUnitId: 'You lack permission to assign accounts to custom organisation units',
                    },
                });
            }
            if (targetUnitDoc.isActive === false) {
                void recordAuditEvent({
                    req,
                    action: 'user.create_denied',
                    targetType: 'User',
                    targetLabel: normalizedEmail,
                    status: 'denied',
                    details: { reason: 'Target organisation unit is inactive', orgUnitId: rawOrgUnitId },
                });
                return res.status(400).json({
                    status: 'error',
                    message: 'Cannot assign a new user to an inactive organisation unit',
                    errors: { orgUnitId: 'Selected organisation unit is currently inactive' },
                });
            }
            assignedOrgUnitId = rawOrgUnitId;
        } else if (!canAssignOrg) {
            if (defaultOrgUnitId === undefined) {
                if (inactiveDefaultDetected) {
                    void recordAuditEvent({
                        req,
                        action: 'user.create_denied',
                        targetType: 'User',
                        targetLabel: normalizedEmail,
                        status: 'denied',
                        details: { reason: 'Authorised default organisation unit is inactive' },
                    });
                    return res.status(400).json({
                        status: 'error',
                        message: 'Your authorised organisation unit is currently inactive and cannot accept new accounts',
                        errors: { orgUnitId: 'Authorised organisation unit is currently inactive' },
                    });
                }
                const reason =
                    accessibleOrgIds !== null && accessibleOrgIds.size > 1
                        ? 'Multiple specific organisation units in scope without users.field.org.assign'
                        : 'No authorised organisation unit available in caller scope';
                void recordAuditEvent({
                    req,
                    action: 'user.create_denied',
                    targetType: 'User',
                    targetLabel: normalizedEmail,
                    status: 'denied',
                    details: { reason },
                });
                return res.status(403).json({
                    status: 'error',
                    message:
                        accessibleOrgIds !== null && accessibleOrgIds.size > 1
                            ? 'Missing field permission: users.field.org.assign to choose an organisation unit'
                            : 'No authorised organisation unit is available in your scope',
                    errors: {
                        orgUnitId:
                            accessibleOrgIds !== null && accessibleOrgIds.size > 1
                                ? 'Requires users.field.org.assign for multi-unit scope'
                                : 'Your account lacks an authorised default organisation unit',
                    },
                });
            }
            assignedOrgUnitId = defaultOrgUnitId;
        } else if (accessibleOrgIds !== null) {
            return res.status(400).json({
                status: 'error',
                message: 'Organisation unit is required within your scope',
                errors: { orgUnitId: 'Select an organisation unit within your scope' },
            });
        }

        if (existingEmail) {
            return res.status(409).json({
                status: 'error',
                message: 'A user with this email address already exists',
                errors: { email: 'Email address is already registered' },
            });
        }

        const createdUser = new User({
            fullName: rawFullName.trim(),
            email: normalizedEmail,
            passwordHash: rawPassword,
            role: roleDoc._id,
            orgUnit: assignedOrgUnitId,
            isActive,
        });

        await createdUser.save();
        await createdUser.populate('role', 'name slug isSystemRole authorityRank orgScope isActive');

        void recordAuditEvent({
            req,
            action: 'user.created',
            targetType: 'User',
            targetId: createdUser._id.toString(),
            targetLabel: `${createdUser.fullName} (${createdUser.email})`,
            orgUnit: createdUser.orgUnit,
            details: {
                roleSlug: roleDoc.slug,
                orgUnitId: assignedOrgUnitId,
                isActive: createdUser.isActive,
            },
        });

        return res.status(201).json({
            status: 'ok',
            user: applyUserFieldVisibility(formatUserRecord(createdUser, orgUnitMap), req.user),
        });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'A user with this email address already exists',
                errors: { email: 'Email address already exists' },
            });
        }
        return next(err);
    }
});

router.patch('/users/:id', checkUserPatchPermissions, async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid user ID' });
        }

        const user = await User.findById(id).populate(
            'role',
            'name slug permissions isSystemRole authorityRank orgScope isActive'
        );
        if (!user) {
            return res.status(404).json({ status: 'error', message: 'User not found' });
        }

        if (!canCallerManageUser(req.user, user)) {
            void recordAuditEvent({
                req,
                action: 'user.edit_denied',
                targetType: 'User',
                targetId: user._id.toString(),
                targetLabel: user.email,
                status: 'denied',
                details: { reason: 'Target account authority rank >= caller rank' },
            });
            return res.status(403).json({
                status: 'error',
                message: 'You cannot modify an account at or above your authority rank',
            });
        }

        if (!canActOnRole(req.user, user.role)) {
            const missing = findMissingDelegationPermissions(req.user, user.role);
            void recordAuditEvent({
                req,
                action: 'user.edit_denied',
                targetType: 'User',
                targetId: user._id.toString(),
                targetLabel: user.email,
                status: 'denied',
                details: {
                    reason: 'Target user role holds permissions caller lacks',
                    missingCount: missing.length,
                },
            });
            return res.status(403).json({
                status: 'error',
                message:
                    'You cannot modify an account whose role grants permissions you do not hold yourself',
            });
        }

        const allUnits =
            mongoose.connection.readyState === 1
                ? await OrganisationUnit.find({}, '_id name code type parent isActive').lean()
                : [];
        const accessibleOrgIds = resolveAccessibleOrgIds(req.user, allUnits);
        const orgUnitMap = new Map(allUnits.map((u) => [u._id.toString(), u]));

        if (!isPlatformAdminUser(req.user) && accessibleOrgIds !== null) {
            if (!isOrgUnitAccessible(accessibleOrgIds, user.orgUnit)) {
                return res.status(403).json({
                    status: 'error',
                    message: 'You cannot modify a user outside your organisation scope',
                });
            }
        }

        const platformAdminRole = await Role.findOne({ slug: 'platform-admin' }).lean();
        const isTargetPlatformAdmin =
            platformAdminRole &&
            user.role &&
            user.role._id.toString() === platformAdminRole._id.toString();

        const nextIsActive =
            req.body?.isActive !== undefined ? Boolean(req.body.isActive) : user.isActive;

        let nextRoleId = user.role?._id?.toString() ?? '';
        if (req.body?.roleId !== undefined && req.body.roleId !== nextRoleId) {
            if (
                !isPlatformAdminUser(req.user) &&
                !callerHasPermission(req.user, 'users.field.role.assign') &&
                !callerHasPermission(req.user, 'roles.assign')
            ) {
                return res.status(403).json({
                    status: 'error',
                    message: 'Missing field permission: users.field.role.assign',
                    errors: { roleId: 'You lack permission to reassign user roles' },
                });
            }
            if (
                typeof req.body.roleId !== 'string' ||
                !mongoose.Types.ObjectId.isValid(req.body.roleId)
            ) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid roleId',
                    errors: { roleId: 'Select a valid role' },
                });
            }
            const nextRoleDoc = await Role.findById(req.body.roleId).lean();
            if (!nextRoleDoc || nextRoleDoc.isActive === false) {
                return res.status(400).json({
                    status: 'error',
                    message: !nextRoleDoc ? 'Selected role does not exist' : 'Selected role is inactive',
                    errors: { roleId: 'Invalid or inactive role' },
                });
            }
            if (!canCallerAccessRole(req.user, nextRoleDoc)) {
                return res.status(403).json({
                    status: 'error',
                    message: 'You cannot assign a role at or above your authority rank',
                    errors: { roleId: 'Role exceeds or equals your authority rank' },
                });
            }
            if (!canActOnRole(req.user, nextRoleDoc)) {
                return res.status(403).json({
                    status: 'error',
                    message:
                        'You cannot assign a role that grants permissions you do not hold yourself',
                    errors: { roleId: 'Role contains permissions you do not hold' },
                });
            }
            nextRoleId = nextRoleDoc._id.toString();
        }

        if (req.body?.orgUnitId !== undefined) {
            const nextOrgId = typeof req.body.orgUnitId === 'string' ? req.body.orgUnitId.trim() : '';
            const currentOrgId = user.orgUnit ? user.orgUnit.toString() : '';
            if (nextOrgId !== currentOrgId) {
                if (
                    !isPlatformAdminUser(req.user) &&
                    !callerHasPermission(req.user, 'users.field.org.assign') &&
                    !callerHasPermission(req.user, 'orgunits.assign')
                ) {
                    return res.status(403).json({
                        status: 'error',
                        message: 'Missing field permission: users.field.org.assign',
                        errors: { orgUnitId: 'You lack permission to move accounts between units' },
                    });
                }
                if (nextOrgId) {
                    if (!mongoose.Types.ObjectId.isValid(nextOrgId) || !orgUnitMap.has(nextOrgId)) {
                        return res.status(400).json({
                            status: 'error',
                            message: 'Selected organisation unit does not exist',
                            errors: { orgUnitId: 'Invalid organisation unit' },
                        });
                    }
                    if (!isOrgUnitAccessible(accessibleOrgIds, nextOrgId)) {
                        return res.status(403).json({
                            status: 'error',
                            message: 'Cross-organisation assignment rejected',
                            errors: { orgUnitId: 'Organisation unit is outside your scope' },
                        });
                    }
                    if (orgUnitMap.get(nextOrgId)?.isActive === false) {
                        return res.status(400).json({
                            status: 'error',
                            message: 'Cannot assign a user to an inactive organisation unit',
                            errors: { orgUnitId: 'Selected organisation unit is currently inactive' },
                        });
                    }
                    user.orgUnit = nextOrgId;
                } else if (isPlatformAdminUser(req.user) || accessibleOrgIds === null) {
                    user.orgUnit = null;
                } else {
                    return res.status(400).json({
                        status: 'error',
                        message: 'Organisation unit cannot be cleared within restricted scope',
                        errors: { orgUnitId: 'Select a valid organisation unit' },
                    });
                }
            }
        }

        if (user._id.toString() === req.user.id) {
            if (!nextIsActive) {
                return res.status(400).json({
                    status: 'error',
                    message: 'You cannot deactivate your own active session account',
                });
            }
            if (isTargetPlatformAdmin && nextRoleId !== platformAdminRole._id.toString()) {
                return res.status(400).json({
                    status: 'error',
                    message: 'You cannot remove your own Platform Admin role',
                });
            }
        }

        if (
            isTargetPlatformAdmin &&
            (!nextIsActive || nextRoleId !== platformAdminRole._id.toString())
        ) {
            const activePlatformAdmins = await User.countDocuments({
                role: platformAdminRole._id,
                isActive: true,
            });
            if (activePlatformAdmins <= 1) {
                return res.status(400).json({
                    status: 'error',
                    message: 'At least one active Platform Admin account must remain',
                });
            }
        }

        if (typeof req.body?.fullName === 'string') {
            if (!req.body.fullName.trim()) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Full name cannot be empty',
                    errors: { fullName: 'Full name is required' },
                });
            }
            user.fullName = req.body.fullName.trim();
        }

        if (typeof req.body?.email === 'string') {
            const normalizedEmail = req.body.email.trim().toLowerCase();
            if (normalizedEmail !== user.email && normalizedEmail !== '[restricted]') {
                if (!isPlatformAdminUser(req.user) && !callerHasPermission(req.user, 'users.field.email.edit')) {
                    return res.status(403).json({
                        status: 'error',
                        message: 'Missing field permission: users.field.email.edit',
                        errors: { email: 'You lack permission to edit account email addresses' },
                    });
                }
                if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
                    return res.status(400).json({
                        status: 'error',
                        message: 'A valid email address is required',
                        errors: { email: 'Please enter a valid email address' },
                    });
                }
                const emailInUse = await User.exists({
                    email: normalizedEmail,
                    _id: { $ne: user._id },
                });
                if (emailInUse) {
                    return res.status(409).json({
                        status: 'error',
                        message: 'Email address is already assigned to another user',
                        errors: { email: 'Email address is already in use' },
                    });
                }
                user.email = normalizedEmail;
            }
        }

        if (typeof req.body?.password === 'string' && req.body.password.length > 0) {
            if (
                !isPlatformAdminUser(req.user) &&
                !callerHasPermission(req.user, 'users.reset_password')
            ) {
                return res.status(403).json({
                    status: 'error',
                    message: 'Missing permission: users.reset_password',
                    errors: { password: 'You lack permission to reset user passwords' },
                });
            }
            if (req.body.password.length < MIN_PASSWORD_LENGTH) {
                return res.status(400).json({
                    status: 'error',
                    message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
                    errors: { password: `Minimum ${MIN_PASSWORD_LENGTH} characters required` },
                });
            }
            user.passwordHash = req.body.password;
            user.tokenVersion =
                (Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0) + 1;
        }

        user.role = nextRoleId;
        user.isActive = nextIsActive;

        await user.save();
        await user.populate('role', 'name slug isSystemRole authorityRank orgScope isActive');

        void recordAuditEvent({
            req,
            action: req.body?.isActive !== undefined && Object.keys(req.body).length === 1 ? 'user.toggled' : 'user.updated',
            targetType: 'User',
            targetId: user._id.toString(),
            targetLabel: `${user.fullName} (${user.email})`,
            orgUnit: user.orgUnit,
            details: {
                roleSlug: user.role?.slug,
                isActive: user.isActive,
                orgUnitId: user.orgUnit ? user.orgUnit.toString() : null,
            },
        });

        return res.status(200).json({
            status: 'ok',
            user: applyUserFieldVisibility(formatUserRecord(user, orgUnitMap), req.user),
        });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'A user with this email address already exists',
                errors: { email: 'Email address already exists' },
            });
        }
        return next(err);
    }
});

router.delete('/users/:id', requirePermission('users.delete'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid user ID' });
        }

        const user = await User.findById(id).populate(
            'role',
            'name slug permissions isSystemRole authorityRank orgScope isActive'
        );
        if (!user) {
            return res.status(404).json({ status: 'error', message: 'User not found' });
        }

        if (!canCallerManageUser(req.user, user)) {
            void recordAuditEvent({
                req,
                action: 'user.delete_denied',
                targetType: 'User',
                targetId: id,
                targetLabel: user.email,
                status: 'denied',
                details: { reason: 'Target account authority rank >= caller rank' },
            });
            return res.status(403).json({
                status: 'error',
                message: 'You cannot delete an account at or above your authority rank',
            });
        }

        if (!canActOnRole(req.user, user.role)) {
            void recordAuditEvent({
                req,
                action: 'user.delete_denied',
                targetType: 'User',
                targetId: id,
                targetLabel: user.email,
                status: 'denied',
                details: { reason: 'Target user role holds permissions caller lacks' },
            });
            return res.status(403).json({
                status: 'error',
                message:
                    'You cannot delete an account whose role grants permissions you do not hold yourself',
            });
        }

        if (user._id.toString() === req.user.id) {
            return res.status(400).json({
                status: 'error',
                message: 'You cannot delete your own account',
            });
        }

        if (!isPlatformAdminUser(req.user)) {
            const callerEffectiveScope = req.user.orgScope || getRoleOrgScope(req.user.role);
            const allUnits =
                callerEffectiveScope === 'subtree'
                    ? await OrganisationUnit.find({}, '_id parent').lean()
                    : [];
            const accessibleOrgIds = resolveAccessibleOrgIds(req.user, allUnits);
            if (!isOrgUnitAccessible(accessibleOrgIds, user.orgUnit)) {
                void recordAuditEvent({
                    req,
                    action: 'user.delete_denied',
                    targetType: 'User',
                    targetId: id,
                    targetLabel: user.email,
                    orgUnit: user.orgUnit,
                    status: 'denied',
                    details: { reason: 'Target user outside caller organisation scope' },
                });
                return res.status(403).json({
                    status: 'error',
                    message: 'You cannot delete a user outside your organisation scope',
                });
            }
        }

        if (user.role?.slug === 'platform-admin' && user.isActive) {
            const activePlatformAdmins = await User.countDocuments({
                role: user.role._id,
                isActive: true,
            });
            if (activePlatformAdmins <= 1) {
                return res.status(400).json({
                    status: 'error',
                    message: 'At least one active Platform Admin account must remain',
                });
            }
        }

        await user.deleteOne();
        void recordAuditEvent({
            req,
            action: 'user.deleted',
            targetType: 'User',
            targetId: id,
            targetLabel: `${user.fullName} (${user.email})`,
            orgUnit: user.orgUnit,
        });

        return res.status(200).json({
            status: 'ok',
            message: 'User deleted successfully',
        });
    } catch (err) {
        return next(err);
    }
});

export default router;
