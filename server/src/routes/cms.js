import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import CmsEntry from '../models/CmsEntry.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import {
    applyCmsFieldVisibility,
    findForbiddenCmsFieldEdit,
} from '../utils/rbacHierarchy.js';

const router = Router();

export const ONE_CMS_RESOURCES = new Set([
    'topbar',
    'ticker',
    'footer',
    'homedisplay',
    'hero',
    'disciplines',
    'spotlight',
    'aboutintro',
    'vision',
    'values',
    'dojonotes',
    'contact',
    'map',
]);

export const MANY_CMS_RESOURCES = new Set([
    'affiliations',
    'partners',
    'testimonials',
    'pathway',
    'members',
    'localities',
    'dojos',
    'events',
    'eventcategories',
    'subevents',
    'photos',
    'videos',
    'gallerycategories',
    'achievements',
    'achievementcategories',
    'news',
    'newscategories',
    'faqs',
    'topics',
]);

export function mergeCmsData(existingData, incomingData, { itemId = null } = {}) {
    const base =
        existingData && typeof existingData === 'object' && !Array.isArray(existingData)
            ? { ...existingData }
            : {};
    for (const [key, value] of Object.entries(incomingData)) {
        if (
            key === 'isHidden' ||
            key === '__proto__' ||
            key === 'constructor' ||
            key === 'prototype'
        ) {
            continue;
        }
        // Never allow masked placeholder text to overwrite actual stored CMS values.
        if (value === '[Restricted]' || value === undefined) {
            continue;
        }
        base[key] = value;
    }
    if (itemId !== null) {
        base.id = itemId;
    }
    return base;
}

export function getResourceKind(resourceKey) {
    if (ONE_CMS_RESOURCES.has(resourceKey)) return 'one';
    if (MANY_CMS_RESOURCES.has(resourceKey)) return 'many';
    return null;
}

function withDynamicPermission(actionResolver) {
    return (req, res, next) => {
        const resource =
            typeof req.params?.resource === 'string'
                ? req.params.resource.trim().toLowerCase()
                : '';
        const kind = getResourceKind(resource);
        if (!kind) {
            return res.status(404).json({
                status: 'error',
                message: `Unknown CMS resource: ${resource}`,
            });
        }

        const actions = actionResolver(req, kind);
        if (actions.error) {
            return res.status(actions.status || 400).json({
                status: 'error',
                message: actions.error,
            });
        }

        const checks = actions.permissions;
        let idx = 0;
        const runNext = (err) => {
            if (err) return next(err);
            if (idx >= checks.length) return next();
            const perm = checks[idx++];
            return requirePermission(perm)(req, res, runNext);
        };
        return runNext();
    };
}

// Public CMS read endpoint (excludes hidden draft entries)
router.get('/public', async (req, res, next) => {
    try {
        const entries = await CmsEntry.find({ isHidden: false })
            .sort({ order: 1, createdAt: 1 })
            .lean();

        const one = {};
        const many = {};

        for (const entry of entries) {
            if (entry.kind === 'one') {
                one[entry.resourceKey] = entry.data;
            } else if (entry.kind === 'many') {
                if (!many[entry.resourceKey]) {
                    many[entry.resourceKey] = [];
                }
                many[entry.resourceKey].push({
                    ...entry.data,
                    id: entry.data?.id ?? entry.itemId,
                    isHidden: Boolean(entry.isHidden),
                });
            }
        }

        return res.status(200).json({
            status: 'ok',
            one,
            many,
        });
    } catch (err) {
        return next(err);
    }
});

// Protected CMS resource read (includes hidden items for authorized editors)
router.get(
    '/:resource',
    requireAuth,
    withDynamicPermission((req) => ({
        permissions: [`${req.params.resource.trim().toLowerCase()}.view`],
    })),
    async (req, res, next) => {
        try {
            const resource = req.params.resource.trim().toLowerCase();
            const kind = getResourceKind(resource);
            const entries = await CmsEntry.find({ resourceKey: resource })
                .sort({ order: 1, createdAt: 1 })
                .lean();

            if (kind === 'one') {
                const entry = entries[0] ?? null;
                return res.status(200).json({
                    status: 'ok',
                    resource,
                    kind,
                    data: entry ? applyCmsFieldVisibility(resource, entry.data, req.user) : null,
                    updatedAt: entry?.updatedAt ?? null,
                });
            }

            return res.status(200).json({
                status: 'ok',
                resource,
                kind,
                items: entries.map((entry) => ({
                    itemId: entry.itemId,
                    order: entry.order,
                    isHidden: Boolean(entry.isHidden),
                    data: {
                        ...applyCmsFieldVisibility(resource, entry.data, req.user),
                        id: entry.data?.id ?? entry.itemId,
                        isHidden: Boolean(entry.isHidden),
                    },
                    updatedAt: entry.updatedAt,
                })),
            });
        } catch (err) {
            return next(err);
        }
    }
);

// Protected `one` resource update
router.put(
    '/:resource',
    requireAuth,
    withDynamicPermission((req, kind) => {
        if (kind !== 'one') {
            return {
                status: 405,
                error: 'PUT is only supported for single-block CMS resources',
            };
        }
        return {
            permissions: [`${req.params.resource.trim().toLowerCase()}.edit`],
        };
    }),
    async (req, res, next) => {
        try {
            const resource = req.params.resource.trim().toLowerCase();
            const data = req.body?.data;

            if (!data || typeof data !== 'object' || Array.isArray(data)) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Request body must include a valid data object',
                });
            }

            const existingEntry = await CmsEntry.findOne({ resourceKey: resource, itemId: 'singleton' }).lean();
            const existingData = existingEntry?.data ?? {};
            const fieldError = findForbiddenCmsFieldEdit(
                resource,
                data,
                existingData,
                req.user
            );
            if (fieldError) {
                return res.status(403).json({ status: 'error', message: fieldError });
            }

            const mergedData = mergeCmsData(existingData, data);

            const updated = await CmsEntry.findOneAndUpdate(
                { resourceKey: resource, itemId: 'singleton' },
                {
                    $set: {
                        resourceKey: resource,
                        kind: 'one',
                        itemId: 'singleton',
                        order: 0,
                        isHidden: false,
                        data: mergedData,
                        updatedBy: req.user.id,
                    },
                },
                { upsert: true, new: true }
            ).lean();

            void recordAuditEvent({
                req,
                action: 'cms.updated',
                targetType: 'CmsEntry',
                targetId: resource,
                targetLabel: `${resource}/singleton`,
            });

            return res.status(200).json({
                status: 'ok',
                resource,
                kind: 'one',
                data: updated.data,
                updatedAt: updated.updatedAt,
            });
        } catch (err) {
            return next(err);
        }
    }
);

// Protected `many` resource create
router.post(
    '/:resource',
    requireAuth,
    withDynamicPermission((req, kind) => {
        if (kind !== 'many') {
            return {
                status: 405,
                error: 'POST is only supported for list CMS resources',
            };
        }
        const resource = req.params.resource.trim().toLowerCase();
        const permissions = [`${resource}.create`];
        if (Boolean(req.body?.isHidden ?? req.body?.data?.isHidden)) {
            permissions.push(`${resource}.hide`);
        }
        return { permissions };
    }),
    async (req, res, next) => {
        try {
            const resource = req.params.resource.trim().toLowerCase();
            const rawData = req.body?.data;

            if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Request body must include a valid data object',
                });
            }

            const fieldError = findForbiddenCmsFieldEdit(resource, rawData, {}, req.user);
            if (fieldError) {
                return res.status(403).json({ status: 'error', message: fieldError });
            }

            const rawItemId =
                typeof req.body?.itemId === 'string' && req.body.itemId.trim()
                    ? req.body.itemId.trim()
                    : typeof rawData.id === 'string' && rawData.id.trim()
                        ? rawData.id.trim()
                        : `${resource}-${Date.now()}`;

            const duplicate = await CmsEntry.exists({
                resourceKey: resource,
                itemId: rawItemId,
            });
            if (duplicate) {
                return res.status(409).json({
                    status: 'error',
                    message: `An item with ID "${rawItemId}" already exists in ${resource}`,
                });
            }

            const count = await CmsEntry.countDocuments({ resourceKey: resource });
            const isHidden = Boolean(req.body?.isHidden ?? rawData.isHidden);
            const data = mergeCmsData({}, rawData, { itemId: rawItemId });

            const created = await CmsEntry.create({
                resourceKey: resource,
                kind: 'many',
                itemId: rawItemId,
                order: Number.isFinite(req.body?.order) ? req.body.order : count,
                isHidden,
                data,
                updatedBy: req.user.id,
            });

            void recordAuditEvent({
                req,
                action: 'cms.created',
                targetType: 'CmsEntry',
                targetId: rawItemId,
                targetLabel: `${resource}/${rawItemId}`,
                details: { isHidden },
            });

            return res.status(201).json({
                status: 'ok',
                resource,
                item: {
                    itemId: created.itemId,
                    order: created.order,
                    isHidden: created.isHidden,
                    data: {
                        ...created.data,
                        id: created.itemId,
                        isHidden: created.isHidden,
                    },
                    updatedAt: created.updatedAt,
                },
            });
        } catch (err) {
            if (err?.code === 11000) {
                return res.status(409).json({
                    status: 'error',
                    message: 'Duplicate item ID in CMS resource',
                });
            }
            return next(err);
        }
    }
);

// Protected `many` resource edit and/or soft-hide
router.patch(
    '/:resource/:itemId',
    requireAuth,
    withDynamicPermission((req, kind) => {
        if (kind !== 'many') {
            return {
                status: 405,
                error: 'PATCH by itemId is only supported for list CMS resources',
            };
        }
        const resource = req.params.resource.trim().toLowerCase();
        const hasDataUpdate = req.body?.data !== undefined;
        const hasOrderUpdate = req.body?.order !== undefined;
        const hasHideUpdate = req.body?.isHidden !== undefined;

        const permissions = [];
        if (hasDataUpdate || hasOrderUpdate || !hasHideUpdate) {
            permissions.push(`${resource}.edit`);
        }
        if (hasHideUpdate) {
            permissions.push(`${resource}.hide`);
        }
        return { permissions };
    }),
    async (req, res, next) => {
        try {
            const resource = req.params.resource.trim().toLowerCase();
            const itemId = req.params.itemId.trim();

            const entry = await CmsEntry.findOne({ resourceKey: resource, itemId });
            if (!entry) {
                return res.status(404).json({
                    status: 'error',
                    message: 'CMS item not found',
                });
            }

            if (req.body?.data !== undefined) {
                if (
                    !req.body.data ||
                    typeof req.body.data !== 'object' ||
                    Array.isArray(req.body.data)
                ) {
                    return res.status(400).json({
                        status: 'error',
                        message: 'data must be a valid object',
                    });
                }
                const fieldError = findForbiddenCmsFieldEdit(
                    resource,
                    req.body.data,
                    entry.data ?? {},
                    req.user
                );
                if (fieldError) {
                    return res.status(403).json({ status: 'error', message: fieldError });
                }
                entry.data = mergeCmsData(entry.data ?? {}, req.body.data, { itemId });
                entry.markModified('data');
            }

            if (req.body?.isHidden !== undefined) {
                entry.isHidden = Boolean(req.body.isHidden);
            }

            if (typeof req.body?.order === 'number' && Number.isFinite(req.body.order)) {
                entry.order = req.body.order;
            }

            entry.updatedBy = req.user.id;
            await entry.save();

            void recordAuditEvent({
                req,
                action:
                    req.body?.isHidden !== undefined && req.body?.data === undefined
                        ? 'cms.visibility_changed'
                        : 'cms.updated',
                targetType: 'CmsEntry',
                targetId: itemId,
                targetLabel: `${resource}/${itemId}`,
                details:
                    req.body?.isHidden !== undefined ? { isHidden: entry.isHidden } : {},
            });

            return res.status(200).json({
                status: 'ok',
                resource,
                item: {
                    itemId: entry.itemId,
                    order: entry.order,
                    isHidden: entry.isHidden,
                    data: {
                        ...entry.data,
                        id: entry.itemId,
                        isHidden: entry.isHidden,
                    },
                    updatedAt: entry.updatedAt,
                },
            });
        } catch (err) {
            return next(err);
        }
    }
);

// Protected `many` resource delete
router.delete(
    '/:resource/:itemId',
    requireAuth,
    withDynamicPermission((req, kind) => {
        if (kind !== 'many') {
            return {
                status: 405,
                error: 'DELETE by itemId is only supported for list CMS resources',
            };
        }
        return {
            permissions: [`${req.params.resource.trim().toLowerCase()}.delete`],
        };
    }),
    async (req, res, next) => {
        try {
            const resource = req.params.resource.trim().toLowerCase();
            const itemId = req.params.itemId.trim();

            const deleted = await CmsEntry.findOneAndDelete({
                resourceKey: resource,
                itemId,
            }).lean();

            if (!deleted) {
                return res.status(404).json({
                    status: 'error',
                    message: 'CMS item not found',
                });
            }

            void recordAuditEvent({
                req,
                action: 'cms.deleted',
                targetType: 'CmsEntry',
                targetId: itemId,
                targetLabel: `${resource}/${itemId}`,
            });

            return res.status(200).json({
                status: 'ok',
                message: 'CMS item deleted successfully',
            });
        } catch (err) {
            return next(err);
        }
    }
);

export default router;
