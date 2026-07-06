import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import teamRoutes from './team.routes';
import vendorRoutes from './vendor.routes';
import assetCategoryRoutes from './assetCategory.routes';
import assetRoutes from './asset.routes';
import dashboardRoutes from './dashboard.routes';
import employeeRoutes from './employee.routes';
import assetRequestRoutes from './assetRequest.routes';
import assetAssignmentRoutes from './assetAssignment.routes';
import assetTransferRoutes from './assetTransfer.routes';
import maintenanceRoutes from './maintenance.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/teams', teamRoutes);
router.use('/vendors', vendorRoutes);
router.use('/asset-categories', assetCategoryRoutes);
router.use('/assets', assetRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/employees', employeeRoutes);
router.use('/asset-requests', assetRequestRoutes);
router.use('/asset-assignments', assetAssignmentRoutes);
router.use('/asset-transfers', assetTransferRoutes);
router.use('/maintenance-records', maintenanceRoutes);

export default router;
