import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { ROLES } from '../../core/config/constants';
import { assignAssetSchema, reassignAssetSchema } from './assetAssignment.validator';
import * as assignmentController from './assetAssignment.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN));

router.get('/', assignmentController.listAssignments);
router.post('/', validate(assignAssetSchema), assignmentController.createAssignment);
router.post('/:id/return', assignmentController.returnAssignment);
router.post('/:id/reassign', validate(reassignAssetSchema), assignmentController.reassignAssignment);

export default router;
