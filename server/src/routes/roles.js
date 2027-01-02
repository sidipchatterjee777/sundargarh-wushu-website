import { Router } from 'express';
import { getPermissionRegistryPayload } from '../config/permissionRegistry.js';
import {
    createRole,
    deleteRole,
    listRoles,
    reassignAndDeleteRole,
    updateRole,
} from '../controllers/roleController.js';
import { requireAnyPermission, requirePermission } from '../middleware/requirePermission.js';

const router = Router();

router.get(
    '/permissions/registry',
    requireAnyPermission(['roles.view', 'roles.create', 'roles.edit', 'users.view']),
    (_req, res) => {
        return res.status(200).json({
            status: 'ok',
            ...getPermissionRegistryPayload(),
        });
    }
);

router.get('/roles', requirePermission('roles.view'), listRoles);
router.post('/roles', requirePermission('roles.create'), createRole);
router.patch('/roles/:id', requireAnyPermission(['roles.edit', 'roles.activate']), updateRole);
router.post(
    '/roles/:id/reassign-and-delete',
    requirePermission('roles.delete'),
    requirePermission('users.edit'),
    reassignAndDeleteRole
);
router.delete('/roles/:id', requirePermission('roles.delete'), deleteRole);

export default router;
