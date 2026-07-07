import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { upload } from '../../core/middleware/upload.middleware';
import { ROLES } from '../../core/config/constants';
import { createAssetSchema, updateAssetSchema } from './asset.validator';
import * as assetController from './asset.controller';
import { getAssetAssignmentHistory } from '../assetAssignment/assetAssignment.controller';
import { getAssetTransferHistory } from '../assetTransfer/assetTransfer.controller';
import { getAssetMaintenanceHistory } from '../maintenance/maintenance.controller';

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
