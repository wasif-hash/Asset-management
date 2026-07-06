import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoryKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { AssetCategoryInput } from '@/types/category.types';
import * as categoryApi from '../api/category.api';

export function useCategories(params: ListParams) {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoryApi.listCategories(params),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssetCategoryInput) => categoryApi.createCategory(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<AssetCategoryInput> }) =>
      categoryApi.updateCategory(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryApi.deleteCategory(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  });
}
