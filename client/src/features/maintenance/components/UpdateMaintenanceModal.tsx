import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { MaintenanceRecord } from '@/types/maintenance.types';
import { useUpdateMaintenance } from '../hooks/useMaintenance';

const schema = z.object({
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
  cost: z.string().optional(),
  completionDate: z.string().optional(),
  remarks: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

interface UpdateMaintenanceModalProps {
  open: boolean;
  onClose: () => void;
  record: MaintenanceRecord;
  assetId: string;
}

export function UpdateMaintenanceModal({ open, onClose, record, assetId }: UpdateMaintenanceModalProps) {
  const updateMaintenance = useUpdateMaintenance();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      status: record.status,
      cost: record.cost !== undefined ? String(record.cost) : '',
      completionDate: record.completionDate?.slice(0, 10) ?? '',
      remarks: record.remarks ?? '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    await updateMaintenance.mutateAsync({
      id: record._id,
      assetId,
      payload: {
        status: values.status,
        cost: values.cost ? Number(values.cost) : undefined,
        completionDate: values.completionDate || undefined,
        remarks: values.remarks,
      },
    });
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title="Update maintenance record">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="status">Status</Label>
          <Select id="status" {...register('status')}>
            <option value="SCHEDULED">Scheduled</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="cost">Cost</Label>
          <Input id="cost" type="number" step="0.01" {...register('cost')} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="completionDate">Completion date</Label>
          <Input id="completionDate" type="date" {...register('completionDate')} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="remarks">Remarks</Label>
          <Input id="remarks" {...register('remarks')} />
        </div>
        {errors.status && <p className="text-xs text-[var(--destructive)]">{errors.status.message}</p>}
        {updateMaintenance.isError && (
          <p className="text-sm text-[var(--destructive)]">{(updateMaintenance.error as Error).message}</p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={updateMaintenance.isPending}>
            {updateMaintenance.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
