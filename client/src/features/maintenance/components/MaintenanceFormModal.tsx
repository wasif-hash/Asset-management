import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useVendors } from '@/features/vendors/hooks/useVendors';
import { useCreateMaintenance } from '../hooks/useMaintenance';

const schema = z.object({
  vendor: z.string().min(1, 'Vendor is required'),
  scheduledDate: z.string().min(1, 'Scheduled date is required'),
  remarks: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

interface MaintenanceFormModalProps {
  open: boolean;
  onClose: () => void;
  assetId: string;
}

export function MaintenanceFormModal({ open, onClose, assetId }: MaintenanceFormModalProps) {
  const createMaintenance = useCreateMaintenance();
  const { data: vendors } = useVendors({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    await createMaintenance.mutateAsync({
      asset: assetId,
      vendor: values.vendor,
      scheduledDate: values.scheduledDate,
      remarks: values.remarks,
    });
    reset();
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title="Schedule maintenance">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
          <Label htmlFor="scheduledDate">Scheduled date</Label>
          <Input id="scheduledDate" type="date" {...register('scheduledDate')} />
          {errors.scheduledDate && (
            <p className="text-xs text-[var(--destructive)]">{errors.scheduledDate.message}</p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="remarks">Remarks</Label>
          <Input id="remarks" {...register('remarks')} />
        </div>
        {createMaintenance.isError && (
          <p className="text-sm text-[var(--destructive)]">{(createMaintenance.error as Error).message}</p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createMaintenance.isPending}>
            {createMaintenance.isPending ? 'Scheduling…' : 'Schedule'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
