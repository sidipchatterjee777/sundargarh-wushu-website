import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import rolesRouter from './roles.js';
import usersRouter from './users.js';

const router = Router();

router.use(requireAuth);
router.use(rolesRouter);
router.use(usersRouter);

export default router;
