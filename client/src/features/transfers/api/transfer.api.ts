import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { AssetTransfer, AssetTransferInput } from '@/types/transfer.types';

export async function listTransfers(params: ListParams & { asset?: string }) {
  const res = await apiClient.get<ApiResponse<AssetTransfer[]>>('/asset-transfers', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function getTransferHistory(assetId: string) {
  const res = await apiClient.get<ApiResponse<AssetTransfer[]>>(`/assets/${assetId}/transfers`);
  return res.data.data;
}

export async function createTransfer(payload: AssetTransferInput) {
  const res = await apiClient.post<ApiResponse<AssetTransfer>>('/asset-transfers', payload);
  return res.data.data;
}
