import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { MaintenanceRecord } from './MaintenanceRecord.model';
import { paginate } from '../../core/services/pagination.service';
import { transitionAssetStatus } from '../asset/assetLifecycle.service';
import { ASSET_STATUS, MAINTENANCE_STATUS } from '../../core/config/constants';

export const listMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, asset, vendor, status } = req.query as Record<string, string>;
  const extraFilter: Record<string, unknown> = {};
  if (asset) extraFilter.asset = asset;
  if (vendor) extraFilter.vendor = vendor;
  if (status) extraFilter.status = status;

  const { items, meta } = await paginate(MaintenanceRecord, { page, limit, sort, extraFilter });
  const populated = await MaintenanceRecord.populate(items, [
    { path: 'asset', select: 'assetId name' },
    { path: 'vendor', select: 'name' },
  ]);
  sendSuccess(res, populated, 'Maintenance records retrieved', 200, meta);
});

export const getAssetMaintenanceHistory = asyncHandler(async (req: Request, res: Response) => {
  const items = await MaintenanceRecord.find({ asset: req.params.assetId, isDeleted: false })
    .sort('-scheduledDate')
    .populate('vendor', 'name');
  sendSuccess(res, items, 'Maintenance history retrieved');
});

export const getMaintenanceRecord = asyncHandler(async (req: Request, res: Response) => {
  const record = await MaintenanceRecord.findOne({ _id: req.params.id, isDeleted: false });
  if (!record) throw new AppError('Maintenance record not found', 404);
  sendSuccess(res, record, 'Maintenance record retrieved');
});

export const createMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const { asset, vendor, scheduledDate, remarks } = req.body;

  const record = await MaintenanceRecord.create({
    asset,
    vendor,
    scheduledDate,
    remarks,
    createdBy: req.user!.id,
  });

  await transitionAssetStatus(asset, ASSET_STATUS.IN_MAINTENANCE, req.user!.id);

  sendSuccess(res, record, 'Maintenance scheduled', 201);
});

export const updateMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const record = await MaintenanceRecord.findOne({ _id: req.params.id, isDeleted: false });
  if (!record) throw new AppError('Maintenance record not found', 404);

  const { status, cost, completionDate, remarks } = req.body;

  if (status === MAINTENANCE_STATUS.COMPLETED && !(completionDate ?? record.completionDate)) {
    throw new AppError('completionDate is required to mark maintenance as completed', 400);
  }

  if (status) record.status = status;
  if (cost !== undefined) record.cost = cost;
  if (completionDate) record.completionDate = completionDate;
  if (remarks !== undefined) record.remarks = remarks;
  record.set('updatedBy', req.user!.id);
  await record.save();

  if (status === MAINTENANCE_STATUS.COMPLETED || status === MAINTENANCE_STATUS.CANCELLED) {
    await transitionAssetStatus(record.asset.toString(), ASSET_STATUS.AVAILABLE, req.user!.id);
  }

  sendSuccess(res, record, 'Maintenance record updated');
});

export const deleteMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const record = await MaintenanceRecord.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, updatedBy: req.user!.id },
    { new: true }
  );
  if (!record) throw new AppError('Maintenance record not found', 404);
  sendSuccess(res, null, 'Maintenance record deleted');
});
