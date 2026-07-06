import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validate } from '../middleware/validate.middleware';
import { ROLES } from '../config/constants';
import { createMaintenanceSchema, updateMaintenanceSchema } from '../validators/maintenance.validator';
import * as maintenanceController from '../controllers/maintenance.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN));

router.get('/', maintenanceController.listMaintenance);
router.get('/:id', maintenanceController.getMaintenanceRecord);
router.post('/', validate(createMaintenanceSchema), maintenanceController.createMaintenance);
router.patch('/:id', validate(updateMaintenanceSchema), maintenanceController.updateMaintenance);
router.delete('/:id', maintenanceController.deleteMaintenance);

export default router;
