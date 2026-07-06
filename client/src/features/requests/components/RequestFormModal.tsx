import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useAssets } from '@/features/assets/hooks/useAssets';
import { useEmployees } from '@/features/employees/hooks/useEmployees';
import { useCreateRequest } from '../hooks/useRequests';

const requestSchema = z.object({
  asset: z.string().min(1, 'Asset is required'),
  requestedFor: z.string().min(1, 'Employee is required'),
  reason: z.string().min(3, 'Minimum 3 characters'),
});
type RequestFormValues = z.infer<typeof requestSchema>;

interface RequestFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function RequestFormModal({ open, onClose }: RequestFormModalProps) {
  const createRequest = useCreateRequest();
  const { data: assets } = useAssets({ limit: 100, status: 'AVAILABLE' });
  const { data: employees } = useEmployees({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RequestFormValues>({ resolver: zodResolver(requestSchema) });

  const onSubmit = async (values: RequestFormValues) => {
    await createRequest.mutateAsync(values);
    reset();
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title="New asset request">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="asset">Asset</Label>
          <Select id="asset" {...register('asset')}>
            <option value="">Select an available asset</option>
            {assets?.items.map((a) => (
              <option key={a._id} value={a._id}>
                {a.assetId} — {a.name}
              </option>
            ))}
          </Select>
          {errors.asset && <p className="text-xs text-[var(--destructive)]">{errors.asset.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="requestedFor">Requested for</Label>
          <Select id="requestedFor" {...register('requestedFor')}>
            <option value="">Select employee</option>
            {employees?.items.map((e) => (
              <option key={e._id} value={e._id}>
                {e.name} ({e.employeeId})
              </option>
            ))}
          </Select>
          {errors.requestedFor && (
            <p className="text-xs text-[var(--destructive)]">{errors.requestedFor.message}</p>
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
        {createRequest.isError && (
          <p className="text-sm text-[var(--destructive)]">{(createRequest.error as Error).message}</p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createRequest.isPending}>
            {createRequest.isPending ? 'Submitting…' : 'Submit request'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
