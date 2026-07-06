import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { User, Role } from '@/types/auth.types';

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export async function listUsers(params: ListParams) {
  const res = await apiClient.get<ApiResponse<User[]>>('/users', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function createUser(payload: CreateUserInput) {
  const res = await apiClient.post<ApiResponse<User>>('/auth/register', payload);
  return res.data.data;
}

export async function updateUser(id: string, payload: Partial<Pick<User, 'name' | 'email' | 'isActive'>>) {
  const res = await apiClient.patch<ApiResponse<User>>(`/users/${id}`, payload);
  return res.data.data;
}

export async function deleteUser(id: string) {
  await apiClient.delete(`/users/${id}`);
}
