import mongoose from 'mongoose';
import OrganisationUnit from '../models/OrganisationUnit.js';
import Role from '../models/Role.js';
import User from '../models/User.js';
import {
    EMAIL_PATTERN,
    formatUserRecord,
    MIN_PASSWORD_LENGTH,
} from '../services/adminFormatters.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { denyWithAudit } from '../utils/deny.js';
import {
    applyUserFieldVisibility,
    callerHasPermission,
    canActOnRole,
    canCallerAccessRole,
    canCallerManageUser,
    findMissingDelegationPermissions,
    getRoleOrgScope,
    isOrgUnitAccessible,
    isPlatformAdminUser,
    resolveAccessibleOrgIds,
} from '../utils/rbacHierarchy.js';

export async function updateUser(req, res, next) {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid user ID' });
        }
        const user = await User.findById(id).populate(
            'role',
            'name slug permissions isSystemRole authorityRank orgScope isActive'
        );
        if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

        if (!canCallerManageUser(req.user, user)) {
            return denyWithAudit({
                req,
                res,
                action: 'user.edit_denied',
                targetType: 'User',
                targetId: user._id.toString(),
                targetLabel: user.email,
                details: { reason: 'Target account authority rank >= caller rank' },
                message: 'You cannot modify an account at or above your authority rank',
            });
        }
        if (!canActOnRole(req.user, user.role)) {
            const missing = findMissingDelegationPermissions(req.user, user.role);
            return denyWithAudit({
                req,
                res,
                action: 'user.edit_denied',
                targetType: 'User',
                targetId: user._id.toString(),
                targetLabel: user.email,
                details: { reason: 'Target user role holds permissions caller lacks', missingCount: missing.length },
                message: 'You cannot modify an account whose role grants permissions you do not hold yourself',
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
            if (typeof req.body.roleId !== 'string' || !mongoose.Types.ObjectId.isValid(req.body.roleId)) {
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
                    message: 'You cannot assign a role that grants permissions you do not hold yourself',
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

        if (isTargetPlatformAdmin && (!nextIsActive || nextRoleId !== platformAdminRole._id.toString())) {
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
                if (await User.exists({ email: normalizedEmail, _id: { $ne: user._id } })) {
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
            if (!isPlatformAdminUser(req.user) && !callerHasPermission(req.user, 'users.reset_password')) {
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
            user.tokenVersion = (Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0) + 1;
        }

        user.role = nextRoleId;
        user.isActive = nextIsActive;
        await user.save();
        await user.populate('role', 'name slug isSystemRole authorityRank orgScope isActive');

        void recordAuditEvent({
            req,
            action:
                req.body?.isActive !== undefined && Object.keys(req.body).length === 1
                    ? 'user.toggled'
                    : 'user.updated',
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
}

export async function deleteUser(req, res, next) {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid user ID' });
        }
        const user = await User.findById(id).populate(
            'role',
            'name slug permissions isSystemRole authorityRank orgScope isActive'
        );
        if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

        if (!canCallerManageUser(req.user, user)) {
            return denyWithAudit({
                req,
                res,
                action: 'user.delete_denied',
                targetType: 'User',
                targetId: id,
                targetLabel: user.email,
                details: { reason: 'Target account authority rank >= caller rank' },
                message: 'You cannot delete an account at or above your authority rank',
            });
        }
        if (!canActOnRole(req.user, user.role)) {
            return denyWithAudit({
                req,
                res,
                action: 'user.delete_denied',
                targetType: 'User',
                targetId: id,
                targetLabel: user.email,
                details: { reason: 'Target user role holds permissions caller lacks' },
                message: 'You cannot delete an account whose role grants permissions you do not hold yourself',
            });
        }
        if (user._id.toString() === req.user.id) {
            return res.status(400).json({ status: 'error', message: 'You cannot delete your own account' });
        }
        if (!isPlatformAdminUser(req.user)) {
            const callerEffectiveScope = req.user.orgScope || getRoleOrgScope(req.user.role);
            const allUnits =
                callerEffectiveScope === 'subtree'
                    ? await OrganisationUnit.find({}, '_id parent').lean()
                    : [];
            const accessibleOrgIds = resolveAccessibleOrgIds(req.user, allUnits);
            if (!isOrgUnitAccessible(accessibleOrgIds, user.orgUnit)) {
                return denyWithAudit({
                    req,
                    res,
                    action: 'user.delete_denied',
                    targetType: 'User',
                    targetId: id,
                    targetLabel: user.email,
                    orgUnit: user.orgUnit,
                    details: { reason: 'Target user outside caller organisation scope' },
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
        return res.status(200).json({ status: 'ok', message: 'User deleted successfully' });
    } catch (err) {
        return next(err);
    }
}
