import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { ROLES } from '../../core/config/constants';
import { createMaintenanceSchema, updateMaintenanceSchema } from './maintenance.validator';
import * as maintenanceController from './maintenance.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN));

router.get('/', maintenanceController.listMaintenance);
router.get('/:id', maintenanceController.getMaintenanceRecord);
router.post('/', validate(createMaintenanceSchema), maintenanceController.createMaintenance);
router.patch('/:id', validate(updateMaintenanceSchema), maintenanceController.updateMaintenance);
router.delete('/:id', maintenanceController.deleteMaintenance);

export default router;
