import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/requireAuth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import Role from '../models/Role.js';
import User from '../models/User.js';

const router = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MIN_PASSWORD_LENGTH = 12;
const PLATFORM_ONLY_PERMISSIONS = new Set(['look.edit', 'look.view', 'navbar.edit']);

router.use(requireAuth);

function isCallerPlatformAdmin(req) {
    return req.user?.role?.slug === 'platform-admin';
}

function formatUserRecord(user) {
    return {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        isActive: Boolean(user.isActive),
        role: user.role
            ? {
                  id: user.role._id ? user.role._id.toString() : user.role.toString(),
                  name: user.role.name ?? 'Unknown Role',
                  slug: user.role.slug ?? '',
                  isSystemRole: Boolean(user.role.isSystemRole),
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
        permissions: Array.isArray(role.permissions) ? [...role.permissions] : [],
        isSystemRole: Boolean(role.isSystemRole),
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

    const blocked = cleaned.filter((p) => PLATFORM_ONLY_PERMISSIONS.has(p));
    if (blocked.length > 0) {
        return {
            status: 403,
            error: `Platform-only permissions (${blocked.join(', ')}) cannot be assigned to custom roles`,
        };
    }

    const callerIsPlatformAdmin = callerUser?.role?.slug === 'platform-admin';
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

function checkUserPatchPermissions(req, res, next) {
    const hasHideChange = req.body?.isActive !== undefined;
    const hasFieldChange =
        req.body?.fullName !== undefined ||
        req.body?.email !== undefined ||
        req.body?.roleId !== undefined ||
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
/* Roles Management (`roles.*`)                                               */
/* -------------------------------------------------------------------------- */

router.get('/roles', requirePermission('roles.view'), async (req, res, next) => {
    try {
        const [roles, userCounts] = await Promise.all([
            Role.find().sort({ isSystemRole: -1, name: 1 }).lean(),
            User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
        ]);

        const countMap = new Map(
            userCounts
                .filter((entry) => entry._id)
                .map((entry) => [entry._id.toString(), entry.count])
        );

        return res.status(200).json({
            status: 'ok',
            roles: roles.map((role) =>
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

        if (typeof rawName !== 'string' || !rawName.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Role name is required',
            });
        }

        const name = rawName.trim();
        const slugSource = typeof rawSlug === 'string' && rawSlug.trim() ? rawSlug : name;
        const slug = slugSource
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');

        if (!slug || !SLUG_PATTERN.test(slug)) {
            return res.status(400).json({
                status: 'error',
                message: 'A valid role slug is required',
            });
        }

        const permResult = sanitizePermissionsInput(rawPermissions, req.user);
        if (permResult.error) {
            return res.status(permResult.status || 400).json({
                status: 'error',
                message: permResult.error,
            });
        }

        const duplicate = await Role.exists({ $or: [{ slug }, { name }] });
        if (duplicate) {
            return res.status(409).json({
                status: 'error',
                message: 'A role with this name or slug already exists',
            });
        }

        const created = await Role.create({
            name,
            slug,
            description: typeof rawDescription === 'string' ? rawDescription.trim() : '',
            permissions: permResult.permissions,
            isSystemRole: false,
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
            });
        }
        return next(err);
    }
});

router.patch('/roles/:id', requirePermission('roles.edit'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid role ID',
            });
        }

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({
                status: 'error',
                message: 'Role not found',
            });
        }

        if (role.isSystemRole && req.body?.permissions !== undefined) {
            return res.status(400).json({
                status: 'error',
                message:
                    'System role permissions are locked to preserve SDWA RBAC policy; create a custom role instead',
            });
        }

        if (role.isSystemRole && !isCallerPlatformAdmin(req)) {
            return res.status(403).json({
                status: 'error',
                message: 'Only Platform Admin can modify system role descriptions',
            });
        }

        if (typeof req.body?.description === 'string') {
            role.description = req.body.description.trim();
        }

        if (!role.isSystemRole) {
            if (typeof req.body?.name === 'string' && req.body.name.trim()) {
                role.name = req.body.name.trim();
            }
            if (req.body?.permissions !== undefined) {
                const permResult = sanitizePermissionsInput(req.body.permissions, req.user);
                if (permResult.error) {
                    return res.status(permResult.status || 400).json({
                        status: 'error',
                        message: permResult.error,
                    });
                }
                role.permissions = permResult.permissions;
            }
        }

        await role.save();
        const userCount = await User.countDocuments({ role: role._id });

        return res.status(200).json({
            status: 'ok',
            role: formatRoleRecord(role, userCount),
        });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'A role with this name already exists',
            });
        }
        return next(err);
    }
});

router.delete('/roles/:id', requirePermission('roles.delete'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid role ID',
            });
        }

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({
                status: 'error',
                message: 'Role not found',
            });
        }

        if (role.isSystemRole) {
            return res.status(400).json({
                status: 'error',
                message: 'System roles cannot be deleted',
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

router.get('/users', requirePermission('users.view'), async (req, res, next) => {
    try {
        const users = await User.find()
            .select('-passwordHash')
            .populate('role', 'name slug isSystemRole')
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            status: 'ok',
            users: users.map(formatUserRecord),
        });
    } catch (err) {
        return next(err);
    }
});

router.post('/users', requirePermission('users.create'), async (req, res, next) => {
    try {
        const rawFullName = req.body?.fullName;
        const rawEmail = req.body?.email;
        const rawPassword = req.body?.password;
        const rawRoleId = req.body?.roleId;
        const isActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true;

        if (typeof rawFullName !== 'string' || !rawFullName.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Full name is required',
            });
        }

        const normalizedEmail = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
        if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
            return res.status(400).json({
                status: 'error',
                message: 'A valid email address is required',
            });
        }

        if (typeof rawPassword !== 'string' || rawPassword.length < MIN_PASSWORD_LENGTH) {
            return res.status(400).json({
                status: 'error',
                message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
            });
        }

        if (typeof rawRoleId !== 'string' || !mongoose.Types.ObjectId.isValid(rawRoleId)) {
            return res.status(400).json({
                status: 'error',
                message: 'A valid roleId is required',
            });
        }

        const [roleDoc, existingEmail] = await Promise.all([
            Role.findById(rawRoleId).lean(),
            User.exists({ email: normalizedEmail }),
        ]);

        if (!roleDoc) {
            return res.status(400).json({
                status: 'error',
                message: 'Selected role does not exist',
            });
        }

        if (roleDoc.slug === 'platform-admin' && !isCallerPlatformAdmin(req)) {
            return res.status(403).json({
                status: 'error',
                message: 'Only Platform Admin can create or assign a Platform Admin account',
            });
        }

        if (existingEmail) {
            return res.status(409).json({
                status: 'error',
                message: 'A user with this email address already exists',
            });
        }

        const createdUser = new User({
            fullName: rawFullName.trim(),
            email: normalizedEmail,
            passwordHash: rawPassword,
            role: roleDoc._id,
            isActive,
        });

        await createdUser.save();
        await createdUser.populate('role', 'name slug isSystemRole');

        return res.status(201).json({
            status: 'ok',
            user: formatUserRecord(createdUser),
        });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'A user with this email address already exists',
            });
        }
        return next(err);
    }
});

router.patch('/users/:id', checkUserPatchPermissions, async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid user ID',
            });
        }

        const user = await User.findById(id).populate('role', 'name slug isSystemRole');
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found',
            });
        }

        const platformAdminRole = await Role.findOne({ slug: 'platform-admin' }).lean();
        const isTargetPlatformAdmin =
            platformAdminRole &&
            user.role &&
            user.role._id.toString() === platformAdminRole._id.toString();

        if (isTargetPlatformAdmin && !isCallerPlatformAdmin(req)) {
            return res.status(403).json({
                status: 'error',
                message: 'Nobody other than a Platform Admin can modify or disable a Platform Admin account',
            });
        }

        const nextIsActive =
            req.body?.isActive !== undefined ? Boolean(req.body.isActive) : user.isActive;

        let nextRoleId = user.role?._id?.toString() ?? '';
        if (req.body?.roleId !== undefined) {
            if (
                typeof req.body.roleId !== 'string' ||
                !mongoose.Types.ObjectId.isValid(req.body.roleId)
            ) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid roleId',
                });
            }
            const nextRoleDoc = await Role.findById(req.body.roleId).lean();
            if (!nextRoleDoc) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Selected role does not exist',
                });
            }
            if (nextRoleDoc.slug === 'platform-admin' && !isCallerPlatformAdmin(req)) {
                return res.status(403).json({
                    status: 'error',
                    message: 'Only Platform Admin can assign the Platform Admin role',
                });
            }
            nextRoleId = nextRoleDoc._id.toString();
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
                });
            }
            user.fullName = req.body.fullName.trim();
        }

        if (typeof req.body?.email === 'string') {
            const normalizedEmail = req.body.email.trim().toLowerCase();
            if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
                return res.status(400).json({
                    status: 'error',
                    message: 'A valid email address is required',
                });
            }
            if (normalizedEmail !== user.email) {
                const emailInUse = await User.exists({
                    email: normalizedEmail,
                    _id: { $ne: user._id },
                });
                if (emailInUse) {
                    return res.status(409).json({
                        status: 'error',
                        message: 'Email address is already assigned to another user',
                    });
                }
                user.email = normalizedEmail;
            }
        }

        if (typeof req.body?.password === 'string' && req.body.password.length > 0) {
            if (req.body.password.length < MIN_PASSWORD_LENGTH) {
                return res.status(400).json({
                    status: 'error',
                    message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
                });
            }
            user.passwordHash = req.body.password;
        }

        user.role = nextRoleId;
        user.isActive = nextIsActive;

        await user.save();
        await user.populate('role', 'name slug isSystemRole');

        return res.status(200).json({
            status: 'ok',
            user: formatUserRecord(user),
        });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'A user with this email address already exists',
            });
        }
        return next(err);
    }
});

router.delete('/users/:id', requirePermission('users.delete'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid user ID',
            });
        }

        const user = await User.findById(id).populate('role', 'slug');
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found',
            });
        }

        if (user.role?.slug === 'platform-admin' && !isCallerPlatformAdmin(req)) {
            return res.status(403).json({
                status: 'error',
                message: 'Nobody other than a Platform Admin can delete a Platform Admin account',
            });
        }

        if (user._id.toString() === req.user.id) {
            return res.status(400).json({
                status: 'error',
                message: 'You cannot delete your own account',
            });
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
        return res.status(200).json({
            status: 'ok',
            message: 'User deleted successfully',
        });
    } catch (err) {
        return next(err);
    }
});

export default router;
