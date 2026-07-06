import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validate } from '../middleware/validate.middleware';
import { ROLES } from '../config/constants';
import {
  createRequestSchema,
  updateRequestSchema,
  rejectRequestSchema,
} from '../validators/assetRequest.validator';
import * as requestController from '../controllers/assetRequest.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN));

router.get('/', requestController.listRequests);
router.get('/:id', requestController.getRequest);
router.post('/', validate(createRequestSchema), requestController.createRequest);
router.patch('/:id', validate(updateRequestSchema), requestController.updateRequest);
router.delete('/:id', requestController.cancelRequest);

router.post('/:id/approve', authorize(ROLES.SUPER_ADMIN), requestController.approveRequest);
router.post(
  '/:id/reject',
  authorize(ROLES.SUPER_ADMIN),
  validate(rejectRequestSchema),
  requestController.rejectRequest
);

export default router;
