import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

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

export async function getSummary() {
  const res = await apiClient.get<ApiResponse<DashboardSummary>>('/dashboard/summary');
  return res.data.data;
}
