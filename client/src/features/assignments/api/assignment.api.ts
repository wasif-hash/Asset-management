import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { AssetAssignment, AssignAssetInput } from '@/types/assignment.types';

export async function listAssignments(params: ListParams & { asset?: string; status?: string }) {
  const res = await apiClient.get<ApiResponse<AssetAssignment[]>>('/asset-assignments', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function getAssignmentHistory(assetId: string) {
  const res = await apiClient.get<ApiResponse<AssetAssignment[]>>(`/assets/${assetId}/assignments`);
  return res.data.data;
}

export async function assignAsset(payload: AssignAssetInput) {
  const res = await apiClient.post<ApiResponse<AssetAssignment>>('/asset-assignments', payload);
  return res.data.data;
}

export async function returnAssignment(assignmentId: string) {
  const res = await apiClient.post<ApiResponse<AssetAssignment>>(`/asset-assignments/${assignmentId}/return`);
  return res.data.data;
}

export async function reassignAssignment(assignmentId: string, newEmployee: string, notes?: string) {
  const res = await apiClient.post<ApiResponse<{ previous: AssetAssignment; next: AssetAssignment }>>(
    `/asset-assignments/${assignmentId}/reassign`,
    { newEmployee, notes }
  );
  return res.data.data;
}
