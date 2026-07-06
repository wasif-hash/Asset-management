import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';
import type { LoginPayload, LoginResponse, User } from '@/types/auth.types';

export async function login(payload: LoginPayload) {
  const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', payload);
  return res.data.data;
}

export async function forgotPassword(email: string) {
  const res = await apiClient.post<ApiResponse<null>>('/auth/forgot-password', { email });
  return res.data.message;
}

export async function resetPassword(token: string, newPassword: string) {
  const res = await apiClient.post<ApiResponse<null>>('/auth/reset-password', { token, newPassword });
  return res.data.message;
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const res = await apiClient.post<ApiResponse<null>>('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return res.data.message;
}

export async function getMe() {
  const res = await apiClient.get<ApiResponse<User>>('/auth/me');
  return res.data.data;
}

export async function updateMe(payload: Partial<Pick<User, 'name' | 'email'>>) {
  const res = await apiClient.patch<ApiResponse<User>>('/auth/me', payload);
  return res.data.data;
}

export async function logout() {
  await apiClient.post('/auth/logout');
}
