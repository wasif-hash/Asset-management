import { Asset } from './Asset.model';
import { AppError } from '../../core/utils/apiError';
import { ASSET_STATUS, AssetStatus } from '../../core/config/constants';

const ASSET_TRANSITIONS: Record<AssetStatus, AssetStatus[]> = {
  [ASSET_STATUS.AVAILABLE]: [ASSET_STATUS.ASSIGNED, ASSET_STATUS.IN_MAINTENANCE, ASSET_STATUS.RETIRED],
  [ASSET_STATUS.ASSIGNED]: [ASSET_STATUS.AVAILABLE, ASSET_STATUS.IN_MAINTENANCE, ASSET_STATUS.RETIRED],
  [ASSET_STATUS.IN_MAINTENANCE]: [ASSET_STATUS.AVAILABLE, ASSET_STATUS.RETIRED],
  [ASSET_STATUS.RETIRED]: [],
};

export function assertValidTransition(current: AssetStatus, next: AssetStatus): void {
  if (current === next) return;
  if (!ASSET_TRANSITIONS[current]?.includes(next)) {
    throw new AppError(`Invalid asset status transition: ${current} -> ${next}`, 409);
  }
}

export async function transitionAssetStatus(
  assetId: string,
  next: AssetStatus,
  updatedBy: string
) {
  const asset = await Asset.findOne({ _id: assetId, isDeleted: false });
  if (!asset) throw new AppError('Asset not found', 404);

  assertValidTransition(asset.status, next);

  asset.status = next;
  asset.set('updatedBy', updatedBy);
  await asset.save();
  return asset;
}
