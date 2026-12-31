import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import AuditLog from '../models/AuditLog.js';
import OrganisationUnit from '../models/OrganisationUnit.js';
import { getCallerRank, isPlatformAdminUser, resolveAccessibleOrgIds } from '../utils/rbacHierarchy.js';

const router = Router();

router.use(requireAuth);

function formatAuditLog(doc) {
    return {
        id: doc._id.toString(),
        actorId: doc.actor ? doc.actor.toString() : null,
        actorName: doc.actorName || 'System',
        actorEmail: doc.actorEmail || '',
        actorRole: doc.actorRole || '',
        actorRank: Number(doc.actorRank || 0),
        action: doc.action,
        targetType: doc.targetType,
        targetId: doc.targetId || '',
        targetLabel: doc.targetLabel || '',
        orgUnitId: doc.orgUnit ? doc.orgUnit.toString() : null,
        status: doc.status,
        details: doc.details ?? {},
        createdAt: doc.createdAt,
    };
}

router.get('/', requirePermission('audit.view'), async (req, res, next) => {
    try {
        const limitRaw = Number.parseInt(String(req.query?.limit ?? '50'), 10);
        const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 200) : 50;
        const actionFilter = typeof req.query?.action === 'string' ? req.query.action.trim() : '';
        const statusFilter = typeof req.query?.status === 'string' ? req.query.status.trim() : '';
        const targetTypeFilter =
            typeof req.query?.targetType === 'string' ? req.query.targetType.trim() : '';
        const query = {};

        if (actionFilter) {
            query.action = { $regex: actionFilter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
        }
        if (['success', 'denied', 'failure'].includes(statusFilter)) {
            query.status = statusFilter;
        }
        if (targetTypeFilter) {
            query.targetType = targetTypeFilter;
        }

        if (!isPlatformAdminUser(req.user)) {
            const units = await OrganisationUnit.find({}, '_id parent').lean();
            const accessibleIds = resolveAccessibleOrgIds(req.user, units);
            const callerRank = getCallerRank(req.user);

            query.actorRank = { $lt: callerRank };
            if (accessibleIds !== null) {
                query.orgUnit = { $in: [...accessibleIds] };
            }
        }

        const logs = await AuditLog.find(query).sort({ createdAt: -1 }).limit(limit).lean();

        return res.status(200).json({
            status: 'ok',
            logs: logs.map(formatAuditLog),
        });
    } catch (err) {
        return next(err);
    }
});

export default router;
