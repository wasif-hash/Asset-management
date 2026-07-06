import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { AssetCategory } from '@/types/category.types';
import { useCreateCategory, useUpdateCategory } from '../hooks/useCategories';

const categorySchema = z.object({
  name: z.string().min(2, 'Minimum 2 characters'),
  description: z.string().optional(),
});
type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryFormModalProps {
  open: boolean;
  onClose: () => void;
  category?: AssetCategory | null;
}

export function CategoryFormModal({ open, onClose, category }: CategoryFormModalProps) {
  const isEdit = !!category;
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    values: { name: category?.name ?? '', description: category?.description ?? '' },
  });

  const isPending = createCategory.isPending || updateCategory.isPending;

  const onSubmit = async (values: CategoryFormValues) => {
    if (isEdit) {
      await updateCategory.mutateAsync({ id: category!._id, payload: values });
    } else {
      await createCategory.mutateAsync(values);
    }
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title={isEdit ? 'Edit category' : 'Create category'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="description">Description</Label>
          <Input id="description" {...register('description')} />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
