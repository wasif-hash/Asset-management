import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { Asset } from '@/types/asset.types';
import { useCategories } from '@/features/categories/hooks/useCategories';
import { useVendors } from '@/features/vendors/hooks/useVendors';
import { useTeams } from '@/features/teams/hooks/useTeams';
import { useCreateAsset, useUpdateAsset } from '../hooks/useAssets';

const assetSchema = z.object({
  name: z.string().min(2, 'Minimum 2 characters'),
  category: z.string().min(1, 'Category is required'),
  vendor: z.string().min(1, 'Vendor is required'),
  team: z.string().optional(),
  serialNumber: z.string().optional(),
  status: z.enum(['AVAILABLE', 'ASSIGNED', 'IN_MAINTENANCE', 'RETIRED']).optional(),
  purchaseCost: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
});
type AssetFormValues = z.infer<typeof assetSchema>;

interface AssetFormModalProps {
  open: boolean;
  onClose: () => void;
  asset?: Asset | null;
}

export function AssetFormModal({ open, onClose, asset }: AssetFormModalProps) {
  const isEdit = !!asset;
  const createAsset = useCreateAsset();
  const updateAsset = useUpdateAsset();

  const { data: categories } = useCategories({ limit: 100 });
  const { data: vendors } = useVendors({ limit: 100 });
  const { data: teams } = useTeams({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssetFormValues>({
    resolver: zodResolver(assetSchema),
    values: {
      name: asset?.name ?? '',
      category: asset?.category?._id ?? '',
      vendor: asset?.vendor?._id ?? '',
      team: asset?.team?._id ?? '',
      serialNumber: asset?.serialNumber ?? '',
      status: asset?.status ?? 'AVAILABLE',
      purchaseCost: asset?.purchaseCost !== undefined ? String(asset.purchaseCost) : '',
      location: asset?.location ?? '',
      notes: asset?.notes ?? '',
    },
  });

  const isPending = createAsset.isPending || updateAsset.isPending;

  const onSubmit = async (values: AssetFormValues) => {
    const payload = {
      ...values,
      team: values.team || undefined,
      purchaseCost: values.purchaseCost ? Number(values.purchaseCost) : undefined,
    };
    if (isEdit) {
      await updateAsset.mutateAsync({ id: asset!._id, payload });
    } else {
      await createAsset.mutateAsync(payload);
    }
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title={isEdit ? 'Edit asset' : 'Create asset'}>
      <form onSubmit={handleSubmit(onSubmit)} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <div className="space-y-1">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="category">Category</Label>
          <Select id="category" {...register('category')}>
            <option value="">Select category</option>
            {categories?.items.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
          {errors.category && <p className="text-xs text-[var(--destructive)]">{errors.category.message}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="vendor">Vendor</Label>
          <Select id="vendor" {...register('vendor')}>
            <option value="">Select vendor</option>
            {vendors?.items.map((v) => (
              <option key={v._id} value={v._id}>
                {v.name}
              </option>
            ))}
          </Select>
          {errors.vendor && <p className="text-xs text-[var(--destructive)]">{errors.vendor.message}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="team">Team</Label>
          <Select id="team" {...register('team')}>
            <option value="">None</option>
            {teams?.items.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="status">Status</Label>
          <Select id="status" {...register('status')}>
            <option value="AVAILABLE">Available</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_MAINTENANCE">In maintenance</option>
            <option value="RETIRED">Retired</option>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="serialNumber">Serial number</Label>
          <Input id="serialNumber" {...register('serialNumber')} />
        </div>

        <div className="space-y-1">
          <Label htmlFor="purchaseCost">Purchase cost</Label>
          <Input id="purchaseCost" type="number" step="0.01" {...register('purchaseCost')} />
        </div>

        <div className="space-y-1">
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...register('location')} />
        </div>

        <div className="space-y-1">
          <Label htmlFor="notes">Notes</Label>
          <Input id="notes" {...register('notes')} />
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
