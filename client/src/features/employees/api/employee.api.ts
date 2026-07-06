import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, ListParams } from '@/types/api.types';
import type { Employee, EmployeeInput } from '@/types/employee.types';

export async function listEmployees(params: ListParams) {
  const res = await apiClient.get<ApiResponse<Employee[]>>('/employees', { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function createEmployee(payload: EmployeeInput) {
  const res = await apiClient.post<ApiResponse<Employee>>('/employees', payload);
  return res.data.data;
}

export async function updateEmployee(id: string, payload: Partial<EmployeeInput>) {
  const res = await apiClient.patch<ApiResponse<Employee>>(`/employees/${id}`, payload);
  return res.data.data;
}

export async function deleteEmployee(id: string) {
  await apiClient.delete(`/employees/${id}`);
}
