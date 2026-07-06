import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { requestKeys, assetKeys, dashboardKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { AssetRequestInput, RequestStatus } from '@/types/request.types';
import * as requestApi from '../api/request.api';

export function useRequests(params: ListParams & { status?: RequestStatus }) {
  return useQuery({
    queryKey: requestKeys.list(params),
    queryFn: () => requestApi.listRequests(params),
  });
}

export function useCreateRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssetRequestInput) => requestApi.createRequest(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: requestKeys.all }),
  });
}

export function useApproveRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => requestApi.approveRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: requestKeys.all });
      queryClient.invalidateQueries({ queryKey: assetKeys.all });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
    },
  });
}

export function useRejectRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, rejectionReason }: { id: string; rejectionReason: string }) =>
      requestApi.rejectRequest(id, rejectionReason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: requestKeys.all }),
  });
}

export function useCancelRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => requestApi.cancelRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: requestKeys.all }),
  });
}
