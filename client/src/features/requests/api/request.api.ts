import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { AssetRequest, AssetRequestInput, RequestStatus } from '@/types/request.types';

export async function listRequests(params: ListParams & { status?: RequestStatus }) {
  const res = await apiClient.get<ApiResponse<AssetRequest[]>>('/asset-requests', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function createRequest(payload: AssetRequestInput) {
  const res = await apiClient.post<ApiResponse<AssetRequest>>('/asset-requests', payload);
  return res.data.data;
}

export async function approveRequest(id: string) {
  const res = await apiClient.post<ApiResponse<AssetRequest>>(`/asset-requests/${id}/approve`);
  return res.data.data;
}

export async function rejectRequest(id: string, rejectionReason: string) {
  const res = await apiClient.post<ApiResponse<AssetRequest>>(`/asset-requests/${id}/reject`, {
    rejectionReason,
  });
  return res.data.data;
}

export async function cancelRequest(id: string) {
  await apiClient.delete(`/asset-requests/${id}`);
}
