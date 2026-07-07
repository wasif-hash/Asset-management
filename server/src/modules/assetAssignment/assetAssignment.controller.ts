import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { AssetAssignment } from './AssetAssignment.model';
import { paginate } from '../../core/services/pagination.service';
import * as assignmentService from './assetAssignment.service';

export const listAssignments = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, asset, employee, status } = req.query as Record<string, string>;
  const extraFilter: Record<string, unknown> = {};
  if (asset) extraFilter.asset = asset;
  if (employee) extraFilter.employee = employee;
  if (status) extraFilter.status = status;

  const { items, meta } = await paginate(AssetAssignment, { page, limit, sort, extraFilter });
  const populated = await AssetAssignment.populate(items, [
    { path: 'asset', select: 'assetId name' },
    { path: 'employee', select: 'name employeeId' },
    { path: 'team', select: 'name' },
  ]);
  sendSuccess(res, populated, 'Assignments retrieved', 200, meta);
});

export const getAssetAssignmentHistory = asyncHandler(async (req: Request, res: Response) => {
  const items = await AssetAssignment.find({ asset: req.params.assetId, isDeleted: false })
    .sort('-assignedDate')
    .populate('employee', 'name employeeId')
    .populate('team', 'name');
  sendSuccess(res, items, 'Assignment history retrieved');
});

export const createAssignment = asyncHandler(async (req: Request, res: Response) => {
  const { asset, employee, notes } = req.body;
  const assignment = await assignmentService.assignAsset({
    assetId: asset,
    employeeId: employee,
    assignedBy: req.user!.id,
    notes,
  });
  sendSuccess(res, assignment, 'Asset assigned', 201);
});

export const returnAssignment = asyncHandler(async (req: Request, res: Response) => {
  const assignment = await assignmentService.returnAsset({
    assignmentId: req.params.id,
    returnedBy: req.user!.id,
  });
  sendSuccess(res, assignment, 'Asset returned');
});

export const reassignAssignment = asyncHandler(async (req: Request, res: Response) => {
  const { newEmployee, notes } = req.body;
  if (!newEmployee) throw new AppError('newEmployee is required', 400);

  const result = await assignmentService.reassignAsset({
    assignmentId: req.params.id,
    newEmployeeId: newEmployee,
    actorId: req.user!.id,
    notes,
  });
  sendSuccess(res, result, 'Asset reassigned');
});
