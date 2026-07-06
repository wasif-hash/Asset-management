import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useEmployees } from '@/features/employees/hooks/useEmployees';
import { useAssignAsset } from '../hooks/useAssignments';

const schema = z.object({
  employee: z.string().min(1, 'Employee is required'),
  notes: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

interface AssignAssetModalProps {
  open: boolean;
  onClose: () => void;
  assetId: string;
}

export function AssignAssetModal({ open, onClose, assetId }: AssignAssetModalProps) {
  const assignAsset = useAssignAsset();
  const { data: employees } = useEmployees({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    await assignAsset.mutateAsync({ asset: assetId, employee: values.employee, notes: values.notes });
    reset();
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title="Assign asset">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="employee">Employee</Label>
          <Select id="employee" {...register('employee')}>
            <option value="">Select employee</option>
            {employees?.items.map((e) => (
              <option key={e._id} value={e._id}>
                {e.name} ({e.employeeId})
              </option>
            ))}
          </Select>
          {errors.employee && <p className="text-xs text-[var(--destructive)]">{errors.employee.message}</p>}
        </div>
        {assignAsset.isError && (
          <p className="text-sm text-[var(--destructive)]">{(assignAsset.error as Error).message}</p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={assignAsset.isPending}>
            {assignAsset.isPending ? 'Assigning…' : 'Assign'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
