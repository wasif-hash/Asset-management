import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { maintenanceKeys, assetKeys, dashboardKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { MaintenanceInput, UpdateMaintenanceInput } from '@/types/maintenance.types';
import * as maintenanceApi from '../api/maintenance.api';

export function useMaintenanceList(params: ListParams & { asset?: string; status?: string }) {
  return useQuery({
    queryKey: maintenanceKeys.list(params),
    queryFn: () => maintenanceApi.listMaintenance(params),
  });
}

export function useMaintenanceHistory(assetId: string | undefined) {
  return useQuery({
    queryKey: maintenanceKeys.history(assetId ?? ''),
    queryFn: () => maintenanceApi.getMaintenanceHistory(assetId!),
    enabled: !!assetId,
  });
}

function invalidateMaintenance(queryClient: ReturnType<typeof useQueryClient>, assetId?: string) {
  queryClient.invalidateQueries({ queryKey: maintenanceKeys.all });
  queryClient.invalidateQueries({ queryKey: assetKeys.all });
  queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
  if (assetId) queryClient.invalidateQueries({ queryKey: maintenanceKeys.history(assetId) });
}

export function useCreateMaintenance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MaintenanceInput) => maintenanceApi.createMaintenance(payload),
    onSuccess: (_data, variables) => invalidateMaintenance(queryClient, variables.asset),
  });
}

export function useUpdateMaintenance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateMaintenanceInput;
      assetId?: string;
    }) => maintenanceApi.updateMaintenance(id, payload),
    onSuccess: (_data, variables) => invalidateMaintenance(queryClient, variables.assetId),
  });
}
