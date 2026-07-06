import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { Team, TeamInput } from '@/types/team.types';

export async function listTeams(params: ListParams) {
  const res = await apiClient.get<ApiResponse<Team[]>>('/teams', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function createTeam(payload: TeamInput) {
  const res = await apiClient.post<ApiResponse<Team>>('/teams', payload);
  return res.data.data;
}

export async function updateTeam(id: string, payload: Partial<TeamInput>) {
  const res = await apiClient.patch<ApiResponse<Team>>(`/teams/${id}`, payload);
  return res.data.data;
}

export async function deleteTeam(id: string) {
  await apiClient.delete(`/teams/${id}`);
}
