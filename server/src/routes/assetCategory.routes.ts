import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validate } from '../middleware/validate.middleware';
import { ROLES } from '../config/constants';
import { createAssetCategorySchema, updateAssetCategorySchema } from '../validators/assetCategory.validator';
import * as categoryController from '../controllers/assetCategory.controller';

const router = Router();

router.use(protect);

router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), categoryController.listCategories);
router.get('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), categoryController.getCategory);
router.post(
  '/',
  authorize(ROLES.SUPER_ADMIN),
  validate(createAssetCategorySchema),
  categoryController.createCategory
);
router.patch(
  '/:id',
  authorize(ROLES.SUPER_ADMIN),
  validate(updateAssetCategorySchema),
  categoryController.updateCategory
);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN), categoryController.deleteCategory);

export default router;
