import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validate } from '../middleware/validate.middleware';
import { ROLES } from '../config/constants';
import { createTransferSchema } from '../validators/assetTransfer.validator';
import * as transferController from '../controllers/assetTransfer.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN));

router.get('/', transferController.listTransfers);
router.post('/', validate(createTransferSchema), transferController.createTransfer);

export default router;
