import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { ROLES } from '../../core/config/constants';
import { createAssetCategorySchema, updateAssetCategorySchema } from './assetCategory.validator';
import * as categoryController from './assetCategory.controller';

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
