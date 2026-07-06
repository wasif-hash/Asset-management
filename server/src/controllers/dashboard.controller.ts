import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import { Asset } from '../models/Asset.model';
import { Vendor } from '../models/Vendor.model';
import { Team } from '../models/Team.model';
import { ASSET_STATUS } from '../config/constants';

export const getSummary = asyncHandler(async (_req: Request, res: Response) => {
  const baseFilter = { isDeleted: false };

  const [total, available, assigned, maintenance, retired, vendors, teams] = await Promise.all([
    Asset.countDocuments(baseFilter),
    Asset.countDocuments({ ...baseFilter, status: ASSET_STATUS.AVAILABLE }),
    Asset.countDocuments({ ...baseFilter, status: ASSET_STATUS.ASSIGNED }),
    Asset.countDocuments({ ...baseFilter, status: ASSET_STATUS.IN_MAINTENANCE }),
    Asset.countDocuments({ ...baseFilter, status: ASSET_STATUS.RETIRED }),
    Vendor.countDocuments(baseFilter),
    Team.countDocuments(baseFilter),
  ]);

  sendSuccess(res, {
    totalAssets: total,
    availableAssets: available,
    assignedAssets: assigned,
    assetsUnderMaintenance: maintenance,
    retiredAssets: retired,
    pendingAssetRequests: 0, // Phase 2
    totalVendors: vendors,
    totalTeams: teams,
  }, 'Dashboard summary retrieved');
});
