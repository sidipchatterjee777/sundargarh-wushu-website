import mongoose from 'mongoose';
import Role from '../models/Role.js';
import User from '../models/User.js';
import {
    formatRoleRecord,
    resolveValidatedOrgScopeInput,
    sanitizePermissionsInput,
    SLUG_PATTERN,
} from '../services/adminFormatters.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { denyWithAudit } from '../utils/deny.js';
import {
    callerHasPermission,
    canActOnRole,
    canCallerAccessRole,
    findMissingDelegationPermissions,
    getCallerRank,
    getRoleAuthorityRank,
    getRoleOrgScope,
    isPlatformAdminUser,
} from '../utils/rbacHierarchy.js';

export async function listRoles(req, res, next) {
    try {
        const search = typeof req.query?.q === 'string' ? req.query.q.trim().toLowerCase() : '';
        const [roles, userCounts] = await Promise.all([
            Role.find().sort({ authorityRank: -1, isSystemRole: -1, name: 1 }).lean(),
            User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
        ]);
        const countMap = new Map(
            userCounts.filter((entry) => entry._id).map((entry) => [entry._id.toString(), entry.count])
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
}

export async function createRole(req, res, next) {
    try {
        const { name: rawName, slug: rawSlug, description: rawDescription } = req.body ?? {};
        const rawPermissions = req.body?.permissions ?? [];
        const rawRank = req.body?.authorityRank ?? 30;
        const errors = {};
        if (typeof rawName !== 'string' || !rawName.trim()) errors.name = 'Role name is required';

        const name = typeof rawName === 'string' ? rawName.trim() : '';
        const slugSource = typeof rawSlug === 'string' && rawSlug.trim() ? rawSlug : name;
        const slug = slugSource.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        if (name && (!slug || !SLUG_PATTERN.test(slug))) {
            errors.slug = 'Role slug must contain lowercase letters, numbers, or hyphens';
        }
        const parsedRank = Number(rawRank);
        if (!Number.isInteger(parsedRank) || parsedRank < 1 || parsedRank > 99) {
            errors.authorityRank = 'Authority rank must be an integer between 1 and 99';
        }
        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ status: 'error', message: Object.values(errors)[0], errors });
        }

        const callerRank = getCallerRank(req.user);
        if (!isPlatformAdminUser(req.user) && parsedRank >= callerRank) {
            return denyWithAudit({
                req,
                res,
                action: 'role.create_denied',
                targetType: 'Role',
                targetLabel: name,
                details: { attemptedRank: parsedRank, callerRank },
                message: `Authority rank (${parsedRank}) must be strictly lower than your own rank (${callerRank})`,
                errors: { authorityRank: `Rank must be lower than your rank (${callerRank})` },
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
        if (await Role.exists({ $or: [{ slug }, { name }] })) {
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
        return res.status(201).json({ status: 'ok', role: formatRoleRecord(created, 0) });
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
}

export async function updateRole(req, res, next) {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid role ID' });
        }
        const hasStatusOnly =
            req.body?.isActive !== undefined &&
            ['name', 'description', 'permissions', 'authorityRank', 'orgScope', 'allowedOrgUnits'].every(
                (k) => req.body?.[k] === undefined
            );
        const neededPerm = hasStatusOnly ? 'roles.activate' : 'roles.edit';
        if (
            !callerHasPermission(req.user, neededPerm) &&
            !(hasStatusOnly && callerHasPermission(req.user, 'roles.edit'))
        ) {
            return res.status(403).json({ status: 'error', message: 'Forbidden: insufficient permissions' });
        }

        const role = await Role.findById(id);
        if (!role) return res.status(404).json({ status: 'error', message: 'Role not found' });

        if (!canCallerAccessRole(req.user, role)) {
            return denyWithAudit({
                req,
                res,
                action: 'role.edit_denied',
                targetType: 'Role',
                targetId: role._id.toString(),
                targetLabel: role.name,
                details: { reason: 'Target role authority rank >= caller rank' },
                message: 'You cannot modify a role at or above your authority rank',
            });
        }
        if (!canActOnRole(req.user, role)) {
            const missing = findMissingDelegationPermissions(req.user, role);
            return denyWithAudit({
                req,
                res,
                action: 'role.edit_denied',
                targetType: 'Role',
                targetId: role._id.toString(),
                targetLabel: role.name,
                details: { reason: 'Target role holds permissions caller lacks', missingCount: missing.length },
                message: 'You cannot modify a role that grants permissions you do not hold yourself',
            });
        }
        if (role.isSystemRole && req.body?.permissions !== undefined) {
            return res.status(400).json({
                status: 'error',
                message: 'System role permissions are locked to preserve SDWA RBAC policy; create a custom role instead',
                errors: { permissions: 'System role permissions cannot be modified' },
            });
        }
        if (role.slug === 'platform-admin' && req.body?.isActive === false) {
            return res.status(400).json({ status: 'error', message: 'Platform Admin system role cannot be deactivated' });
        }
        if (role.isSystemRole && !isPlatformAdminUser(req.user)) {
            return res.status(403).json({ status: 'error', message: 'Only Platform Admin can modify system role settings' });
        }

        const prevPermissions = new Set(role.permissions ?? []);
        const previousValue = {
            name: role.name,
            description: role.description ?? '',
            authorityRank: getRoleAuthorityRank(role),
            orgScope: getRoleOrgScope(role),
            allowedOrgUnits: (role.allowedOrgUnits ?? []).map((x) => x.toString()),
            isActive: role.isActive !== false,
            permissionsCount: (role.permissions ?? []).length,
        };

        if (typeof req.body?.description === 'string') role.description = req.body.description.trim();
        if (req.body?.isActive !== undefined) role.isActive = Boolean(req.body.isActive);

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
                        errors: { authorityRank: `Rank must be lower than your rank (${callerRank})` },
                    });
                }
                role.authorityRank = parsedRank;
            }
            if (req.body?.orgScope !== undefined || req.body?.allowedOrgUnits !== undefined) {
                const existingOrgUnits = (role.allowedOrgUnits ?? []).map((x) => x.toString());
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
                    allowedOrgUnits: (role.allowedOrgUnits ?? []).map((x) => x.toString()),
                    isActive: role.isActive !== false,
                    permissionsCount: (role.permissions ?? []).length,
                },
                grantedCount: granted.length,
                revokedCount: revoked.length,
                granted: granted.slice(0, 25),
                revoked: revoked.slice(0, 25),
            },
        });
        return res.status(200).json({ status: 'ok', role: formatRoleRecord(role, userCount) });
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
}

export { deleteRole, reassignAndDeleteRole } from './roleDeleteController.js';
