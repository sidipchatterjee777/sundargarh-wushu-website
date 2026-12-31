import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireAnyPermission, requirePermission } from '../middleware/requirePermission.js';
import OrganisationUnit, { ORG_UNIT_TYPES } from '../models/OrganisationUnit.js';
import User from '../models/User.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { ensureDefaultOrgHierarchy } from '../utils/orgSeedHelper.js';
import { isOrgUnitAccessible, resolveAccessibleOrgIds } from '../utils/rbacHierarchy.js';

const router = Router();
const CODE_PATTERN = /^[A-Z0-9][A-Z0-9_-]{1,31}$/;

router.use(requireAuth);

function formatOrgUnit(unit, parentMap, userCountMap) {
    const id = unit._id.toString();
    const parentId = unit.parent ? unit.parent.toString() : null;
    const parentDoc = parentId ? parentMap.get(parentId) : null;

    return {
        id,
        name: unit.name,
        code: unit.code,
        type: unit.type,
        parentId,
        parentName: parentDoc?.name ?? null,
        description: unit.description ?? '',
        isActive: Boolean(unit.isActive),
        userCount: userCountMap.get(id) ?? 0,
        createdAt: unit.createdAt,
        updatedAt: unit.updatedAt,
    };
}

// List organisation units filtered to caller's accessible scope
router.get(
    '/',
    requireAnyPermission(['orgunits.view', 'users.view', 'roles.view']),
    async (req, res, next) => {
        try {
            const units = await ensureDefaultOrgHierarchy();
            const accessibleIds = resolveAccessibleOrgIds(req.user, units);

            const userCounts = await User.aggregate([
                { $group: { _id: '$orgUnit', count: { $sum: 1 } } },
            ]);
            const userCountMap = new Map(
                userCounts.filter((c) => c._id).map((c) => [c._id.toString(), c.count])
            );
            const parentMap = new Map(units.map((u) => [u._id.toString(), u]));

            const scopedUnits =
                accessibleIds === null
                    ? units
                    : units.filter((u) => accessibleIds.has(u._id.toString()));

            return res.status(200).json({
                status: 'ok',
                orgUnits: scopedUnits.map((u) => formatOrgUnit(u, parentMap, userCountMap)),
            });
        } catch (err) {
            return next(err);
        }
    }
);

router.post('/', requirePermission('orgunits.create'), async (req, res, next) => {
    try {
        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
        const type = typeof req.body?.type === 'string' ? req.body.type.trim().toLowerCase() : 'block';
        const parentId = typeof req.body?.parentId === 'string' ? req.body.parentId.trim() : '';
        const description =
            typeof req.body?.description === 'string' ? req.body.description.trim() : '';
        const isActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true;

        const errors = {};
        if (!name) errors.name = 'Organisation unit name is required';
        if (!rawCode || !CODE_PATTERN.test(rawCode)) {
            errors.code = 'Code must be 2–32 characters (A–Z, 0–9, - or _)';
        }
        if (!ORG_UNIT_TYPES.includes(type)) {
            errors.type = 'Invalid unit type';
        }
        if (!parentId || !mongoose.Types.ObjectId.isValid(parentId)) {
            errors.parentId = 'A valid parent organisation unit is required';
        }

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                status: 'error',
                message: Object.values(errors)[0],
                errors,
            });
        }

        const units = await OrganisationUnit.find().lean();
        const accessibleIds = resolveAccessibleOrgIds(req.user, units);
        if (!isOrgUnitAccessible(accessibleIds, parentId)) {
            void recordAuditEvent({
                req,
                action: 'orgunit.create_denied',
                targetType: 'OrganisationUnit',
                targetLabel: name,
                status: 'denied',
                details: { reason: 'Parent unit outside caller org scope', parentId },
            });
            return res.status(403).json({
                status: 'error',
                message: 'You cannot create units outside your assigned organisation subtree',
                errors: { parentId: 'Parent unit is outside your organisation scope' },
            });
        }

        const parentDoc = units.find((u) => u._id.toString() === parentId);
        if (!parentDoc) {
            return res.status(404).json({
                status: 'error',
                message: 'Selected parent organisation unit was not found',
                errors: { parentId: 'Parent unit not found' },
            });
        }
        if (parentDoc.isActive === false) {
            return res.status(400).json({
                status: 'error',
                message: 'Cannot create a child organisation unit under an inactive parent',
                errors: { parentId: 'Parent organisation unit is currently inactive' },
            });
        }

        const duplicateCode = await OrganisationUnit.exists({ code: rawCode });
        if (duplicateCode) {
            return res.status(409).json({
                status: 'error',
                message: 'An organisation unit with this code already exists',
                errors: { code: 'Unit code already exists' },
            });
        }

        const created = await OrganisationUnit.create({
            name,
            code: rawCode,
            type,
            parent: parentDoc._id,
            description,
            isActive,
            createdBy: req.user.id,
            updatedBy: req.user.id,
        });

        const parentMap = new Map(units.map((u) => [u._id.toString(), u]));
        void recordAuditEvent({
            req,
            action: 'orgunit.created',
            targetType: 'OrganisationUnit',
            targetId: created._id.toString(),
            targetLabel: `${created.name} (${created.code})`,
            orgUnit: created._id,
            details: { type: created.type, parentId: parentDoc._id.toString() },
        });

        return res.status(201).json({
            status: 'ok',
            orgUnit: formatOrgUnit(created.toObject(), parentMap, new Map()),
        });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'An organisation unit with this code already exists',
                errors: { code: 'Unit code already exists' },
            });
        }
        return next(err);
    }
});

router.patch('/:id', requireAnyPermission(['orgunits.edit', 'orgunits.hide']), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid organisation unit ID' });
        }

        const hasHideOnly =
            req.body?.isActive !== undefined &&
            req.body?.name === undefined &&
            req.body?.description === undefined &&
            req.body?.type === undefined &&
            req.body?.parentId === undefined;
        const needed = hasHideOnly ? 'orgunits.hide' : 'orgunits.edit';
        if (!req.user.permissions.includes(needed)) {
            return res.status(403).json({
                status: 'error',
                message: 'Forbidden: insufficient permissions',
            });
        }

        const units = await OrganisationUnit.find().lean();
        const accessibleIds = resolveAccessibleOrgIds(req.user, units);
        if (!isOrgUnitAccessible(accessibleIds, id)) {
            return res.status(403).json({
                status: 'error',
                message: 'You cannot modify an organisation unit outside your scope',
            });
        }

        const unit = await OrganisationUnit.findById(id);
        if (!unit) {
            return res.status(404).json({ status: 'error', message: 'Organisation unit not found' });
        }

        if (!unit.parent && req.body?.isActive === false) {
            return res.status(400).json({
                status: 'error',
                message: 'The root District HQ organisation unit cannot be deactivated',
            });
        }

        if (typeof req.body?.name === 'string') {
            const trimmed = req.body.name.trim();
            if (!trimmed) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Organisation unit name cannot be empty',
                    errors: { name: 'Unit name is required' },
                });
            }
            unit.name = trimmed;
        }
        if (typeof req.body?.description === 'string') {
            unit.description = req.body.description.trim();
        }
        if (typeof req.body?.type === 'string') {
            const nextType = req.body.type.trim().toLowerCase();
            if (!ORG_UNIT_TYPES.includes(nextType)) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid organisation unit type',
                    errors: { type: 'Invalid unit type' },
                });
            }
            unit.type = nextType;
        }
        if (req.body?.isActive !== undefined) {
            if (!req.user.permissions.includes('orgunits.hide')) {
                return res.status(403).json({
                    status: 'error',
                    message: 'Forbidden: missing orgunits.hide permission',
                });
            }
            unit.isActive = Boolean(req.body.isActive);
        }

        unit.updatedBy = req.user.id;
        await unit.save();

        const parentMap = new Map(units.map((u) => [u._id.toString(), u]));
        const userCount = await User.countDocuments({ orgUnit: unit._id });

        void recordAuditEvent({
            req,
            action: hasHideOnly ? 'orgunit.toggled' : 'orgunit.updated',
            targetType: 'OrganisationUnit',
            targetId: unit._id.toString(),
            targetLabel: `${unit.name} (${unit.code})`,
            orgUnit: unit._id,
            details: { isActive: unit.isActive, type: unit.type },
        });

        return res.status(200).json({
            status: 'ok',
            orgUnit: formatOrgUnit(unit.toObject(), parentMap, new Map([[unit._id.toString(), userCount]])),
        });
    } catch (err) {
        return next(err);
    }
});

router.delete('/:id', requirePermission('orgunits.delete'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: 'error', message: 'Invalid organisation unit ID' });
        }

        const units = await OrganisationUnit.find().lean();
        const accessibleIds = resolveAccessibleOrgIds(req.user, units);
        if (!isOrgUnitAccessible(accessibleIds, id)) {
            return res.status(403).json({
                status: 'error',
                message: 'You cannot delete an organisation unit outside your scope',
            });
        }

        const unit = await OrganisationUnit.findById(id);
        if (!unit) {
            return res.status(404).json({ status: 'error', message: 'Organisation unit not found' });
        }
        if (!unit.parent) {
            return res.status(400).json({
                status: 'error',
                message: 'The root District HQ unit cannot be deleted',
            });
        }

        const [childCount, assignedUsers] = await Promise.all([
            OrganisationUnit.countDocuments({ parent: unit._id }),
            User.countDocuments({ orgUnit: unit._id }),
        ]);

        if (childCount > 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Reassign or delete child organisation units before deleting this unit',
            });
        }
        if (assignedUsers > 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Reassign assigned staff users before deleting this organisation unit',
            });
        }

        await unit.deleteOne();
        void recordAuditEvent({
            req,
            action: 'orgunit.deleted',
            targetType: 'OrganisationUnit',
            targetId: id,
            targetLabel: `${unit.name} (${unit.code})`,
        });

        return res.status(200).json({
            status: 'ok',
            message: 'Organisation unit deleted successfully',
        });
    } catch (err) {
        return next(err);
    }
});

export default router;
