import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employeeKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { EmployeeInput } from '@/types/employee.types';
import * as employeeApi from '../api/employee.api';

export function useEmployees(params: ListParams) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => employeeApi.listEmployees(params),
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeeInput) => employeeApi.createEmployee(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<EmployeeInput> }) =>
      employeeApi.updateEmployee(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => employeeApi.deleteEmployee(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}
