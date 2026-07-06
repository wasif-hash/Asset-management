import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validate } from '../middleware/validate.middleware';
import { ROLES } from '../config/constants';
import { createEmployeeSchema, updateEmployeeSchema } from '../validators/employee.validator';
import * as employeeController from '../controllers/employee.controller';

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
