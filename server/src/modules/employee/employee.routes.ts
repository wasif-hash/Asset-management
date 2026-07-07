import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { ROLES } from '../../core/config/constants';
import { createEmployeeSchema, updateEmployeeSchema } from './employee.validator';
import * as employeeController from './employee.controller';

const router = Router();

router.use(protect);

router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), employeeController.listEmployees);
router.get('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), employeeController.getEmployee);
router.post(
  '/',
  authorize(ROLES.SUPER_ADMIN),
  validate(createEmployeeSchema),
  employeeController.createEmployee
);
router.patch(
  '/:id',
  authorize(ROLES.SUPER_ADMIN),
  validate(updateEmployeeSchema),
  employeeController.updateEmployee
);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN), employeeController.deleteEmployee);

export default router;
