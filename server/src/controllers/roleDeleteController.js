import mongoose from 'mongoose';
import Role from '../models/Role.js';
import User from '../models/User.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { denyWithAudit } from '../utils/deny.js';
import { canActOnRole, canCallerAccessRole } from '../utils/rbacHierarchy.js';

export async function reassignAndDeleteRole(req, res, next) {
    try {
        const { id } = req.params;
        const replacementRoleId =
            typeof req.body?.replacementRoleId === 'string' ? req.body.replacementRoleId.trim() : '';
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
        if (!role) return res.status(404).json({ status: 'error', message: 'Role not found' });
        if (role.isSystemRole) {
            return res.status(400).json({ status: 'error', message: 'Critical system roles cannot be deleted' });
        }
        if (!canCallerAccessRole(req.user, role)) {
            return res.status(403).json({ status: 'error', message: 'You cannot delete a role at or above your authority rank' });
        }
        if (!canActOnRole(req.user, role)) {
            return res.status(403).json({
                status: 'error',
                message: 'You cannot reassign or delete a role that grants permissions you do not hold yourself',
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
                message: 'Replacement role grants permissions you do not hold yourself',
                errors: { replacementRoleId: 'Replacement role contains permissions outside your authority' },
            });
        }
        const assignedCount = await User.countDocuments({ role: role._id });
        if (assignedCount > 0) {
            await User.updateMany({ role: role._id }, { $set: { role: replacementRole._id } });
        }
        await role.deleteOne();
        void recordAuditEvent({
            req,
            action: 'role.reassigned_and_deleted',
            targetType: 'Role',
            targetId: id,
            targetLabel: `${role.name} (${role.slug})`,
            details: {
                previousValue: { roleName: role.name, roleSlug: role.slug, assignedUsersCount: assignedCount },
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

export async function deleteRole(req, res, next) {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid role ID' });
        }
        const role = await Role.findById(id);
        if (!role) return res.status(404).json({ status: 'error', message: 'Role not found' });
        if (!canCallerAccessRole(req.user, role)) {
            return denyWithAudit({
                req,
                res,
                action: 'role.delete_denied',
                targetType: 'Role',
                targetId: id,
                targetLabel: role.name,
                details: { reason: 'Target role rank >= caller rank' },
                message: 'You cannot delete a role at or above your authority rank',
            });
        }
        if (!canActOnRole(req.user, role)) {
            return res.status(403).json({
                status: 'error',
                message: 'You cannot delete a role that grants permissions you do not hold yourself',
            });
        }
        if (role.isSystemRole) {
            return res.status(400).json({ status: 'error', message: 'Critical system roles cannot be deleted' });
        }
        if ((await User.countDocuments({ role: role._id })) > 0) {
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
        return res.status(200).json({ status: 'ok', message: 'Role deleted successfully' });
    } catch (err) {
        return next(err);
    }
}
