import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { ROLES } from '../config/constants';
import * as dashboardController from '../controllers/dashboard.controller';

const router = Router();

router.get('/summary', protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), dashboardController.getSummary);

export default router;
