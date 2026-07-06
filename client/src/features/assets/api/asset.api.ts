import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { Asset, AssetInput, AssetListFilters } from '@/types/asset.types';

export async function listAssets(params: ListParams & AssetListFilters) {
  const res = await apiClient.get<ApiResponse<Asset[]>>('/assets', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function getAsset(id: string) {
  const res = await apiClient.get<ApiResponse<Asset>>(`/assets/${id}`);
  return res.data.data;
}

export async function createAsset(payload: AssetInput) {
  const res = await apiClient.post<ApiResponse<Asset>>('/assets', payload);
  return res.data.data;
}

export async function updateAsset(id: string, payload: Partial<AssetInput>) {
  const res = await apiClient.patch<ApiResponse<Asset>>(`/assets/${id}`, payload);
  return res.data.data;
}

export async function deleteAsset(id: string) {
  await apiClient.delete(`/assets/${id}`);
}

export async function uploadAttachment(id: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient.post<ApiResponse<Asset>>(`/assets/${id}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}
