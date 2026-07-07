import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import userRoutes from '../modules/auth/user.routes';
import teamRoutes from '../modules/team/team.routes';
import vendorRoutes from '../modules/vendor/vendor.routes';
import assetCategoryRoutes from '../modules/assetCategory/assetCategory.routes';
import assetRoutes from '../modules/asset/asset.routes';
import dashboardRoutes from '../modules/dashboard/dashboard.routes';
import employeeRoutes from '../modules/employee/employee.routes';
import assetRequestRoutes from '../modules/assetRequest/assetRequest.routes';
import assetAssignmentRoutes from '../modules/assetAssignment/assetAssignment.routes';
import assetTransferRoutes from '../modules/assetTransfer/assetTransfer.routes';
import maintenanceRoutes from '../modules/maintenance/maintenance.routes';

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
