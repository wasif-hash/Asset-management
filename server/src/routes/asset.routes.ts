import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validate } from '../middleware/validate.middleware';
import { upload } from '../middleware/upload.middleware';
import { ROLES } from '../config/constants';
import { createAssetSchema, updateAssetSchema } from '../validators/asset.validator';
import * as assetController from '../controllers/asset.controller';
import { getAssetAssignmentHistory } from '../controllers/assetAssignment.controller';
import { getAssetTransferHistory } from '../controllers/assetTransfer.controller';
import { getAssetMaintenanceHistory } from '../controllers/maintenance.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN));

router.get('/', assetController.listAssets);
router.get('/:id', assetController.getAsset);
router.post('/', validate(createAssetSchema), assetController.createAsset);
router.patch('/:id', validate(updateAssetSchema), assetController.updateAsset);
router.delete('/:id', assetController.deleteAsset);
router.post('/:id/attachments', upload.single('file'), assetController.uploadAttachment);

router.get('/:assetId/assignments', getAssetAssignmentHistory);
router.get('/:assetId/transfers', getAssetTransferHistory);
router.get('/:assetId/maintenance', getAssetMaintenanceHistory);

export default router;
