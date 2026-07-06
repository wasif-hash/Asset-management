import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validate } from '../middleware/validate.middleware';
import { ROLES } from '../config/constants';
import { createVendorSchema, updateVendorSchema } from '../validators/vendor.validator';
import * as vendorController from '../controllers/vendor.controller';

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
