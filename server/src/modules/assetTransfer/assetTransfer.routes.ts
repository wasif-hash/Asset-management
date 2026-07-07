import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { ROLES } from '../../core/config/constants';
import { createTransferSchema } from './assetTransfer.validator';
import * as transferController from './assetTransfer.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN));

router.get('/', transferController.listTransfers);
router.post('/', validate(createTransferSchema), transferController.createTransfer);

export default router;
