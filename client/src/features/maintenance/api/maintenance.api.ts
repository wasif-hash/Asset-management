import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { MaintenanceRecord, MaintenanceInput, UpdateMaintenanceInput } from '@/types/maintenance.types';

export async function listMaintenance(params: ListParams & { asset?: string; status?: string }) {
  const res = await apiClient.get<ApiResponse<MaintenanceRecord[]>>('/maintenance-records', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function getMaintenanceHistory(assetId: string) {
  const res = await apiClient.get<ApiResponse<MaintenanceRecord[]>>(`/assets/${assetId}/maintenance`);
  return res.data.data;
}

export async function createMaintenance(payload: MaintenanceInput) {
  const res = await apiClient.post<ApiResponse<MaintenanceRecord>>('/maintenance-records', payload);
  return res.data.data;
}

export async function updateMaintenance(id: string, payload: UpdateMaintenanceInput) {
  const res = await apiClient.patch<ApiResponse<MaintenanceRecord>>(`/maintenance-records/${id}`, payload);
  return res.data.data;
}
