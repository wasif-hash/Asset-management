import { Asset } from '../asset/Asset.model';
import { Vendor } from '../vendor/Vendor.model';
import { Team } from '../team/Team.model';
import { ASSET_STATUS } from '../../core/config/constants';

export interface DashboardSummary {
  totalAssets: number;
  availableAssets: number;
  assignedAssets: number;
  assetsUnderMaintenance: number;
  retiredAssets: number;
  pendingAssetRequests: number;
  totalVendors: number;
  totalTeams: number;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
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

  return {
    totalAssets: total,
    availableAssets: available,
    assignedAssets: assigned,
    assetsUnderMaintenance: maintenance,
    retiredAssets: retired,
    pendingAssetRequests: 0, // Phase 2
    totalVendors: vendors,
    totalTeams: teams,
  };
}
