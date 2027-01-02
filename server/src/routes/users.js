import { Router } from 'express';
import { createUser, listUsers } from '../controllers/userListCreateController.js';
import { deleteUser, updateUser } from '../controllers/userUpdateDeleteController.js';
import { requireAnyPermission, requirePermission } from '../middleware/requirePermission.js';
import { checkUserPatchPermissions } from '../services/adminFormatters.js';

const router = Router();

router.get(
    '/users',
    requireAnyPermission(['users.view', 'users.view_own_unit', 'users.view_below_units']),
    listUsers
);
router.post('/users', requirePermission('users.create'), createUser);
router.patch('/users/:id', checkUserPatchPermissions, updateUser);
router.delete('/users/:id', requirePermission('users.delete'), deleteUser);

export default router;
