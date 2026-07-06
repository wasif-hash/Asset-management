import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { transferKeys, assignmentKeys, assetKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { AssetTransferInput } from '@/types/transfer.types';
import * as transferApi from '../api/transfer.api';

export function useTransfers(params: ListParams & { asset?: string }) {
  return useQuery({
    queryKey: transferKeys.list(params),
    queryFn: () => transferApi.listTransfers(params),
  });
}

export function useTransferHistory(assetId: string | undefined) {
  return useQuery({
    queryKey: transferKeys.history(assetId ?? ''),
    queryFn: () => transferApi.getTransferHistory(assetId!),
    enabled: !!assetId,
  });
}

export function useCreateTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssetTransferInput) => transferApi.createTransfer(payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: transferKeys.all });
      queryClient.invalidateQueries({ queryKey: assignmentKeys.all });
      queryClient.invalidateQueries({ queryKey: assetKeys.all });
      queryClient.invalidateQueries({ queryKey: transferKeys.history(variables.asset) });
      queryClient.invalidateQueries({ queryKey: assignmentKeys.history(variables.asset) });
    },
  });
}
