import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { assignmentKeys, assetKeys, dashboardKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { AssignAssetInput } from '@/types/assignment.types';
import * as assignmentApi from '../api/assignment.api';

export function useAssignments(params: ListParams & { asset?: string; status?: string }) {
  return useQuery({
    queryKey: assignmentKeys.list(params),
    queryFn: () => assignmentApi.listAssignments(params),
  });
}

export function useAssignmentHistory(assetId: string | undefined) {
  return useQuery({
    queryKey: assignmentKeys.history(assetId ?? ''),
    queryFn: () => assignmentApi.getAssignmentHistory(assetId!),
    enabled: !!assetId,
  });
}

function invalidateAssetRelated(queryClient: ReturnType<typeof useQueryClient>, assetId?: string) {
  queryClient.invalidateQueries({ queryKey: assignmentKeys.all });
  queryClient.invalidateQueries({ queryKey: assetKeys.all });
  queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
  if (assetId) queryClient.invalidateQueries({ queryKey: assignmentKeys.history(assetId) });
}

export function useAssignAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignAssetInput) => assignmentApi.assignAsset(payload),
    onSuccess: (_data, variables) => invalidateAssetRelated(queryClient, variables.asset),
  });
}

export function useReturnAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ assignmentId }: { assignmentId: string; assetId?: string }) =>
      assignmentApi.returnAssignment(assignmentId),
    onSuccess: (_data, variables) => invalidateAssetRelated(queryClient, variables.assetId),
  });
}

export function useReassignAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      assignmentId,
      newEmployee,
      notes,
    }: {
      assignmentId: string;
      newEmployee: string;
      notes?: string;
      assetId?: string;
    }) => assignmentApi.reassignAssignment(assignmentId, newEmployee, notes),
    onSuccess: (_data, variables) => invalidateAssetRelated(queryClient, variables.assetId),
  });
}
