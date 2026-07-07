import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { ROLES } from '../../core/config/constants';
import * as dashboardController from './dashboard.controller';

const router = Router();

router.get('/summary', protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), dashboardController.getSummary);

export default router;
