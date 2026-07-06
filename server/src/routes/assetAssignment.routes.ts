import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validate } from '../middleware/validate.middleware';
import { ROLES } from '../config/constants';
import { assignAssetSchema, reassignAssetSchema } from '../validators/assetAssignment.validator';
import * as assignmentController from '../controllers/assetAssignment.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN));

router.get('/', assignmentController.listAssignments);
router.post('/', validate(assignAssetSchema), assignmentController.createAssignment);
router.post('/:id/return', assignmentController.returnAssignment);
router.post('/:id/reassign', validate(reassignAssetSchema), assignmentController.reassignAssignment);

export default router;
