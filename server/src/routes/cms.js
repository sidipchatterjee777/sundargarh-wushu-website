import { Router } from 'express';
import {
    createCmsItem,
    deleteCmsItem,
    getAdminCmsResource,
    getPublicCms,
    putCmsSingleton,
    updateCmsItem,
} from '../controllers/cmsController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import {
    getResourceKind,
    MANY_CMS_RESOURCES,
    mergeCmsData,
    ONE_CMS_RESOURCES,
    withDynamicPermission,
} from '../utils/cmsResourceUtils.js';

export { getResourceKind, MANY_CMS_RESOURCES, mergeCmsData, ONE_CMS_RESOURCES };

const router = Router();

router.get('/public', getPublicCms);

router.get(
    '/:resource',
    requireAuth,
    withDynamicPermission((req) => ({
        permissions: [`${req.params.resource.trim().toLowerCase()}.view`],
    })),
    getAdminCmsResource
);

router.put(
    '/:resource',
    requireAuth,
    withDynamicPermission((req, kind) =>
        kind !== 'one'
            ? { status: 405, error: 'PUT is only supported for single-block CMS resources' }
            : { permissions: [`${req.params.resource.trim().toLowerCase()}.edit`] }
    ),
    putCmsSingleton
);

router.post(
    '/:resource',
    requireAuth,
    withDynamicPermission((req, kind) => {
        if (kind !== 'many') {
            return { status: 405, error: 'POST is only supported for list CMS resources' };
        }
        const resource = req.params.resource.trim().toLowerCase();
        const permissions = [`${resource}.create`];
        if (Boolean(req.body?.isHidden ?? req.body?.data?.isHidden)) {
            permissions.push(`${resource}.hide`);
        }
        return { permissions };
    }),
    createCmsItem
);

router.patch(
    '/:resource/:itemId',
    requireAuth,
    withDynamicPermission((req, kind) => {
        if (kind !== 'many') {
            return { status: 405, error: 'PATCH by itemId is only supported for list CMS resources' };
        }
        const resource = req.params.resource.trim().toLowerCase();
        const hasDataUpdate = req.body?.data !== undefined;
        const hasOrderUpdate = req.body?.order !== undefined;
        const hasHideUpdate = req.body?.isHidden !== undefined;
        const permissions = [];
        if (hasDataUpdate || hasOrderUpdate || !hasHideUpdate) permissions.push(`${resource}.edit`);
        if (hasHideUpdate) permissions.push(`${resource}.hide`);
        return { permissions };
    }),
    updateCmsItem
);

router.delete(
    '/:resource/:itemId',
    requireAuth,
    withDynamicPermission((req, kind) =>
        kind !== 'many'
            ? { status: 405, error: 'DELETE by itemId is only supported for list CMS resources' }
            : { permissions: [`${req.params.resource.trim().toLowerCase()}.delete`] }
    ),
    deleteCmsItem
);

export default router;
