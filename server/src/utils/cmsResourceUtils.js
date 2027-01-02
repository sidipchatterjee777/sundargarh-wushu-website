import { requirePermission } from '../middleware/requirePermission.js';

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

export function getResourceKind(resourceKey) {
    if (ONE_CMS_RESOURCES.has(resourceKey)) return 'one';
    if (MANY_CMS_RESOURCES.has(resourceKey)) return 'many';
    return null;
}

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

export function withDynamicPermission(actionResolver) {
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
