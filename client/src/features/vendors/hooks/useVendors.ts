import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { vendorKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { VendorInput } from '@/types/vendor.types';
import * as vendorApi from '../api/vendor.api';

export function useVendors(params: ListParams) {
  return useQuery({
    queryKey: vendorKeys.list(params),
    queryFn: () => vendorApi.listVendors(params),
  });
}

export function useCreateVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VendorInput) => vendorApi.createVendor(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: vendorKeys.all }),
  });
}

export function useUpdateVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<VendorInput> }) =>
      vendorApi.updateVendor(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: vendorKeys.all }),
  });
}

export function useDeleteVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vendorApi.deleteVendor(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: vendorKeys.all }),
  });
}
