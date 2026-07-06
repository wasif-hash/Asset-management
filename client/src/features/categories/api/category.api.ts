import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { AssetCategory, AssetCategoryInput } from '@/types/category.types';

export async function listCategories(params: ListParams) {
  const res = await apiClient.get<ApiResponse<AssetCategory[]>>('/asset-categories', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function createCategory(payload: AssetCategoryInput) {
  const res = await apiClient.post<ApiResponse<AssetCategory>>('/asset-categories', payload);
  return res.data.data;
}

export async function updateCategory(id: string, payload: Partial<AssetCategoryInput>) {
  const res = await apiClient.patch<ApiResponse<AssetCategory>>(`/asset-categories/${id}`, payload);
  return res.data.data;
}

export async function deleteCategory(id: string) {
  await apiClient.delete(`/asset-categories/${id}`);
}
