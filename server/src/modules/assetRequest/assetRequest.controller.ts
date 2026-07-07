import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { AssetRequest } from './AssetRequest.model';
import { paginate } from '../../core/services/pagination.service';
import { generateSequentialId } from '../../core/services/id.service';
import { assignAsset } from '../assetAssignment/assetAssignment.service';
import { REQUEST_STATUS } from '../../core/config/constants';

export const listRequests = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, status } = req.query as Record<string, string>;
  const extraFilter: Record<string, unknown> = {};
  if (status) extraFilter.status = status;

  const { items, meta } = await paginate(AssetRequest, { page, limit, sort, extraFilter });
  const populated = await AssetRequest.populate(items, [
    { path: 'asset', select: 'assetId name' },
    { path: 'requestedFor', select: 'name employeeId' },
    { path: 'requestedBy', select: 'name' },
    { path: 'reviewedBy', select: 'name' },
  ]);
  sendSuccess(res, populated, 'Requests retrieved', 200, meta);
});

export const getRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await AssetRequest.findOne({ _id: req.params.id, isDeleted: false })
    .populate('asset', 'assetId name')
    .populate('requestedFor', 'name employeeId')
    .populate('requestedBy', 'name')
    .populate('reviewedBy', 'name');
  if (!request) throw new AppError('Request not found', 404);
  sendSuccess(res, request, 'Request retrieved');
});

export const createRequest = asyncHandler(async (req: Request, res: Response) => {
  const requestId = await generateSequentialId('request', 'REQ');
  const request = await AssetRequest.create({
    ...req.body,
    requestId,
    requestedBy: req.user!.id,
    createdBy: req.user!.id,
  });
  sendSuccess(res, request, 'Request submitted', 201);
});

export const updateRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await AssetRequest.findOne({ _id: req.params.id, isDeleted: false });
  if (!request) throw new AppError('Request not found', 404);
  if (request.status !== REQUEST_STATUS.PENDING) {
    throw new AppError('Only pending requests can be edited', 409);
  }

  Object.assign(request, req.body);
  request.set('updatedBy', req.user!.id);
  await request.save();
  sendSuccess(res, request, 'Request updated');
});

export const cancelRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await AssetRequest.findOne({ _id: req.params.id, isDeleted: false });
  if (!request) throw new AppError('Request not found', 404);
  if (request.status !== REQUEST_STATUS.PENDING) {
    throw new AppError('Only pending requests can be cancelled', 409);
  }

  request.isDeleted = true;
  request.set('updatedBy', req.user!.id);
  await request.save();
  sendSuccess(res, null, 'Request cancelled');
});

export const approveRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await AssetRequest.findOne({ _id: req.params.id, isDeleted: false });
  if (!request) throw new AppError('Request not found', 404);
  if (request.status !== REQUEST_STATUS.PENDING) {
    throw new AppError('Only pending requests can be approved', 409);
  }

  await assignAsset({
    assetId: request.asset.toString(),
    employeeId: request.requestedFor.toString(),
    assignedBy: req.user!.id,
    notes: `Fulfilled via request ${request.requestId}`,
  });

  request.status = REQUEST_STATUS.APPROVED;
  request.set('reviewedBy', req.user!.id);
  request.reviewedAt = new Date();
  request.set('updatedBy', req.user!.id);
  await request.save();

  sendSuccess(res, request, 'Request approved');
});

export const rejectRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await AssetRequest.findOne({ _id: req.params.id, isDeleted: false });
  if (!request) throw new AppError('Request not found', 404);
  if (request.status !== REQUEST_STATUS.PENDING) {
    throw new AppError('Only pending requests can be rejected', 409);
  }

  request.status = REQUEST_STATUS.REJECTED;
  request.rejectionReason = req.body.rejectionReason;
  request.set('reviewedBy', req.user!.id);
  request.reviewedAt = new Date();
  request.set('updatedBy', req.user!.id);
  await request.save();

  sendSuccess(res, request, 'Request rejected');
});
