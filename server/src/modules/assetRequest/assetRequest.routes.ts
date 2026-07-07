import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { ROLES } from '../../core/config/constants';
import {
  createRequestSchema,
  updateRequestSchema,
  rejectRequestSchema,
} from './assetRequest.validator';
import * as requestController from './assetRequest.controller';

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
