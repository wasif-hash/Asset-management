import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { assetKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { AssetInput, AssetListFilters } from '@/types/asset.types';
import * as assetApi from '../api/asset.api';

export function useAssets(params: ListParams & AssetListFilters) {
  return useQuery({
    queryKey: assetKeys.list(params),
    queryFn: () => assetApi.listAssets(params),
  });
}

export function useAsset(id: string | undefined) {
  return useQuery({
    queryKey: assetKeys.detail(id ?? ''),
    queryFn: () => assetApi.getAsset(id!),
    enabled: !!id,
  });
}

export function useCreateAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssetInput) => assetApi.createAsset(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: assetKeys.all }),
  });
}

export function useUpdateAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<AssetInput> }) =>
      assetApi.updateAsset(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: assetKeys.all }),
  });
}

export function useDeleteAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assetApi.deleteAsset(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: assetKeys.all }),
  });
}

export function useUploadAttachment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => assetApi.uploadAttachment(id, file),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: assetKeys.detail(variables.id) }),
  });
}
