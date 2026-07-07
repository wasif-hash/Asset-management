import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { ROLES } from '../../core/config/constants';
import { createVendorSchema, updateVendorSchema } from './vendor.validator';
import * as vendorController from './vendor.controller';

const router = Router();

router.use(protect);

router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), vendorController.listVendors);
router.get('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), vendorController.getVendor);
router.post('/', authorize(ROLES.SUPER_ADMIN), validate(createVendorSchema), vendorController.createVendor);
router.patch(
  '/:id',
  authorize(ROLES.SUPER_ADMIN),
  validate(updateVendorSchema),
  vendorController.updateVendor
);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN), vendorController.deleteVendor);

export default router;
