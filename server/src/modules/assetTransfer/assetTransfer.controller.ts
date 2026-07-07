import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { AssetTransfer } from './AssetTransfer.model';
import { paginate } from '../../core/services/pagination.service';
import { getActiveAssignment, reassignAsset } from '../assetAssignment/assetAssignment.service';

export const listTransfers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, asset } = req.query as Record<string, string>;
  const extraFilter: Record<string, unknown> = {};
  if (asset) extraFilter.asset = asset;

  const { items, meta } = await paginate(AssetTransfer, { page, limit, sort, extraFilter });
  const populated = await AssetTransfer.populate(items, [
    { path: 'asset', select: 'assetId name' },
    { path: 'fromEmployee', select: 'name employeeId' },
    { path: 'toEmployee', select: 'name employeeId' },
  ]);
  sendSuccess(res, populated, 'Transfers retrieved', 200, meta);
});

export const getAssetTransferHistory = asyncHandler(async (req: Request, res: Response) => {
  const items = await AssetTransfer.find({ asset: req.params.assetId, isDeleted: false })
    .sort('-transferDate')
    .populate('fromEmployee', 'name employeeId')
    .populate('toEmployee', 'name employeeId');
  sendSuccess(res, items, 'Transfer history retrieved');
});

export const createTransfer = asyncHandler(async (req: Request, res: Response) => {
  const { asset, toEmployee, reason } = req.body;

  const activeAssignment = await getActiveAssignment(asset);
  if (!activeAssignment) throw new AppError('Asset has no active assignment to transfer', 409);

  const fromEmployee = activeAssignment.employee;

  const { previous, next } = await reassignAsset({
    assignmentId: activeAssignment.id,
    newEmployeeId: toEmployee,
    actorId: req.user!.id,
    notes: reason,
  });

  const transfer = await AssetTransfer.create({
    asset,
    fromEmployee,
    toEmployee,
    reason,
    transferredBy: req.user!.id,
    previousAssignment: previous.id,
    newAssignment: next.id,
    createdBy: req.user!.id,
  });

  sendSuccess(res, transfer, 'Asset transferred', 201);
});
