import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { Vendor, VendorInput } from '@/types/vendor.types';

export async function listVendors(params: ListParams) {
  const res = await apiClient.get<ApiResponse<Vendor[]>>('/vendors', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function createVendor(payload: VendorInput) {
  const res = await apiClient.post<ApiResponse<Vendor>>('/vendors', payload);
  return res.data.data;
}

export async function updateVendor(id: string, payload: Partial<VendorInput>) {
  const res = await apiClient.patch<ApiResponse<Vendor>>(`/vendors/${id}`, payload);
  return res.data.data;
}

export async function deleteVendor(id: string) {
  await apiClient.delete(`/vendors/${id}`);
}
