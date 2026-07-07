import { AssetAssignment } from './AssetAssignment.model';
import { Asset } from '../asset/Asset.model';
import { AppError } from '../../core/utils/apiError';
import { ASSET_STATUS, ASSIGNMENT_STATUS } from '../../core/config/constants';
import { transitionAssetStatus } from '../asset/assetLifecycle.service';

export async function getActiveAssignment(assetId: string) {
  return AssetAssignment.findOne({ asset: assetId, status: ASSIGNMENT_STATUS.ACTIVE, isDeleted: false });
}

export async function assignAsset(input: {
  assetId: string;
  employeeId: string;
  assignedBy: string;
  notes?: string;
}) {
  const asset = await Asset.findOne({ _id: input.assetId, isDeleted: false });
  if (!asset) throw new AppError('Asset not found', 404);

  const existingActive = await getActiveAssignment(input.assetId);
  if (existingActive) throw new AppError('Asset already has an active assignment', 409);

  const assignment = await AssetAssignment.create({
    asset: input.assetId,
    employee: input.employeeId,
    team: asset.team,
    assignedBy: input.assignedBy,
    notes: input.notes,
    createdBy: input.assignedBy,
  });

  await transitionAssetStatus(input.assetId, ASSET_STATUS.ASSIGNED, input.assignedBy);

  return assignment;
}

export async function returnAsset(input: { assignmentId: string; returnedBy: string }) {
  const assignment = await AssetAssignment.findOne({ _id: input.assignmentId, isDeleted: false });
  if (!assignment) throw new AppError('Assignment not found', 404);
  if (assignment.status !== ASSIGNMENT_STATUS.ACTIVE) {
    throw new AppError('Assignment is not active', 409);
  }

  assignment.status = ASSIGNMENT_STATUS.RETURNED;
  assignment.returnDate = new Date();
  assignment.set('returnedBy', input.returnedBy);
  assignment.set('updatedBy', input.returnedBy);
  await assignment.save();

  await transitionAssetStatus(assignment.asset.toString(), ASSET_STATUS.AVAILABLE, input.returnedBy);

  return assignment;
}

export async function reassignAsset(input: {
  assignmentId: string;
  newEmployeeId: string;
  actorId: string;
  notes?: string;
}) {
  const current = await AssetAssignment.findOne({ _id: input.assignmentId, isDeleted: false });
  if (!current) throw new AppError('Assignment not found', 404);
  if (current.status !== ASSIGNMENT_STATUS.ACTIVE) {
    throw new AppError('Assignment is not active', 409);
  }

  current.status = ASSIGNMENT_STATUS.TRANSFERRED;
  current.returnDate = new Date();
  current.set('returnedBy', input.actorId);
  current.set('updatedBy', input.actorId);
  await current.save();

  const asset = await Asset.findOne({ _id: current.asset, isDeleted: false });
  if (!asset) throw new AppError('Asset not found', 404);

  const newAssignment = await AssetAssignment.create({
    asset: current.asset,
    employee: input.newEmployeeId,
    team: asset.team,
    assignedBy: input.actorId,
    notes: input.notes,
    createdBy: input.actorId,
  });

  // Asset remains ASSIGNED throughout a reassignment — no lifecycle transition needed.

  return { previous: current, next: newAssignment };
}
