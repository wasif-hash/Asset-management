import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useEmployees } from '@/features/employees/hooks/useEmployees';
import { useCreateTransfer } from '../hooks/useTransfers';

const schema = z.object({
  toEmployee: z.string().min(1, 'Employee is required'),
  reason: z.string().min(3, 'Minimum 3 characters'),
});
type FormValues = z.infer<typeof schema>;

interface TransferAssetModalProps {
  open: boolean;
  onClose: () => void;
  assetId: string;
  currentEmployeeName?: string;
}

export function TransferAssetModal({ open, onClose, assetId, currentEmployeeName }: TransferAssetModalProps) {
  const createTransfer = useCreateTransfer();
  const { data: employees } = useEmployees({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    await createTransfer.mutateAsync({ asset: assetId, toEmployee: values.toEmployee, reason: values.reason });
    reset();
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title="Transfer asset">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label>Current holder</Label>
          <Input value={currentEmployeeName ?? '—'} disabled />
        </div>
        <div className="space-y-1">
          <Label htmlFor="toEmployee">Transfer to</Label>
          <Select id="toEmployee" {...register('toEmployee')}>
            <option value="">Select employee</option>
            {employees?.items.map((e) => (
              <option key={e._id} value={e._id}>
                {e.name} ({e.employeeId})
              </option>
            ))}
          </Select>
          {errors.toEmployee && (
            <p className="text-xs text-[var(--destructive)]">{errors.toEmployee.message}</p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="reason">Reason</Label>
          <textarea
            id="reason"
            {...register('reason')}
            className="flex min-h-16 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          />
          {errors.reason && <p className="text-xs text-[var(--destructive)]">{errors.reason.message}</p>}
        </div>
        {createTransfer.isError && (
          <p className="text-sm text-[var(--destructive)]">{(createTransfer.error as Error).message}</p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createTransfer.isPending}>
            {createTransfer.isPending ? 'Transferring…' : 'Transfer'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
