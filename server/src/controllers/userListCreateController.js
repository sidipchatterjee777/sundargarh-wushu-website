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
    isOrgUnitAccessible,
    isPlatformAdminUser,
    resolveAccessibleOrgIds,
} from '../utils/rbacHierarchy.js';

export async function listUsers(req, res, next) {
    try {
        const search = typeof req.query?.q === 'string' ? req.query.q.trim().toLowerCase() : '';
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

        return res.status(200).json({ status: 'ok', users: visibleUsers });
    } catch (err) {
        return next(err);
    }
}

export async function createUser(req, res, next) {
    try {
        const rawFullName = req.body?.fullName;
        const rawEmail = req.body?.email;
        const rawPassword = req.body?.password;
        const rawRoleId = req.body?.roleId;
        const rawOrgUnitId =
            typeof req.body?.orgUnitId === 'string' ? req.body.orgUnitId.trim() : '';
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
            return res.status(400).json({ status: 'error', message: Object.values(errors)[0], errors });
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
                message: !roleDoc ? 'Selected role does not exist' : 'Cannot assign an inactive role',
                errors: { roleId: !roleDoc ? 'Role does not exist' : 'Selected role is inactive' },
            });
        }
        if (!canCallerAccessRole(req.user, roleDoc)) {
            return denyWithAudit({
                req,
                res,
                action: 'user.create_denied',
                targetType: 'User',
                targetLabel: normalizedEmail,
                details: { reason: 'Attempted to assign equal or higher authority role', roleSlug: roleDoc.slug },
                message: 'You can only assign roles strictly below your authority rank',
                errors: { roleId: 'Role exceeds or equals your authority rank' },
            });
        }
        if (!canActOnRole(req.user, roleDoc)) {
            const missing = findMissingDelegationPermissions(req.user, roleDoc);
            return denyWithAudit({
                req,
                res,
                action: 'user.create_denied',
                targetType: 'User',
                targetLabel: normalizedEmail,
                details: {
                    reason: 'Attempted indirect permission escalation via role assignment',
                    roleSlug: roleDoc.slug,
                    missingCount: missing.length,
                },
                message: 'You cannot assign a role that grants permissions you do not hold yourself',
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
                if (orgUnitMap.get(callerUnitId)?.isActive === false) inactiveDefaultDetected = true;
                else defaultOrgUnitId = callerUnitId;
            } else {
                defaultOrgUnitId = null;
            }
        } else if (callerUnitId && accessibleOrgIds.has(callerUnitId) && orgUnitMap.has(callerUnitId)) {
            if (orgUnitMap.get(callerUnitId)?.isActive === false) inactiveDefaultDetected = true;
            else defaultOrgUnitId = callerUnitId;
        } else if (accessibleOrgIds.size === 1) {
            const [onlyUnitId] = accessibleOrgIds;
            const onlyUnitDoc = orgUnitMap.get(onlyUnitId);
            if (onlyUnitDoc) {
                if (onlyUnitDoc.isActive === false) inactiveDefaultDetected = true;
                else defaultOrgUnitId = onlyUnitId;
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
                return denyWithAudit({
                    req,
                    res,
                    action: 'user.create_denied',
                    targetType: 'User',
                    targetLabel: normalizedEmail,
                    details: { reason: 'Cross-organisation user create attempt', orgUnitId: rawOrgUnitId },
                    message: 'You cannot assign accounts to an organisation unit outside your scope',
                    errors: { orgUnitId: 'Organisation unit is outside your scope' },
                });
            }
            if (!canAssignOrg && rawOrgUnitId !== (defaultOrgUnitId ?? '')) {
                if (inactiveDefaultDetected && rawOrgUnitId === callerUnitId) {
                    return denyWithAudit({
                        req,
                        res,
                        status: 400,
                        action: 'user.create_denied',
                        targetType: 'User',
                        targetLabel: normalizedEmail,
                        details: { reason: 'Assigned default organisation unit is inactive', orgUnitId: rawOrgUnitId },
                        message: 'Your assigned organisation unit is currently inactive and cannot accept new accounts',
                        errors: { orgUnitId: 'Assigned organisation unit is currently inactive' },
                    });
                }
                return denyWithAudit({
                    req,
                    res,
                    action: 'user.create_denied',
                    targetType: 'User',
                    targetLabel: normalizedEmail,
                    details: { reason: 'Missing users.field.org.assign permission', orgUnitId: rawOrgUnitId },
                    message: 'Missing field permission: users.field.org.assign',
                    errors: { orgUnitId: 'You lack permission to assign accounts to custom organisation units' },
                });
            }
            if (targetUnitDoc.isActive === false) {
                return denyWithAudit({
                    req,
                    res,
                    status: 400,
                    action: 'user.create_denied',
                    targetType: 'User',
                    targetLabel: normalizedEmail,
                    details: { reason: 'Target organisation unit is inactive', orgUnitId: rawOrgUnitId },
                    message: 'Cannot assign a new user to an inactive organisation unit',
                    errors: { orgUnitId: 'Selected organisation unit is currently inactive' },
                });
            }
            assignedOrgUnitId = rawOrgUnitId;
        } else if (!canAssignOrg) {
            if (defaultOrgUnitId === undefined) {
                if (inactiveDefaultDetected) {
                    return denyWithAudit({
                        req,
                        res,
                        status: 400,
                        action: 'user.create_denied',
                        targetType: 'User',
                        targetLabel: normalizedEmail,
                        details: { reason: 'Authorised default organisation unit is inactive' },
                        message: 'Your authorised organisation unit is currently inactive and cannot accept new accounts',
                        errors: { orgUnitId: 'Authorised organisation unit is currently inactive' },
                    });
                }
                const multi = accessibleOrgIds !== null && accessibleOrgIds.size > 1;
                return denyWithAudit({
                    req,
                    res,
                    action: 'user.create_denied',
                    targetType: 'User',
                    targetLabel: normalizedEmail,
                    details: {
                        reason: multi
                            ? 'Multiple specific organisation units in scope without users.field.org.assign'
                            : 'No authorised organisation unit available in caller scope',
                    },
                    message: multi
                        ? 'Missing field permission: users.field.org.assign to choose an organisation unit'
                        : 'No authorised organisation unit is available in your scope',
                    errors: {
                        orgUnitId: multi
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
}
