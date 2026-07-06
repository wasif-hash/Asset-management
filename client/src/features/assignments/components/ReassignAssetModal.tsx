import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useEmployees } from '@/features/employees/hooks/useEmployees';
import { useReassignAssignment } from '../hooks/useAssignments';

const schema = z.object({
  newEmployee: z.string().min(1, 'Employee is required'),
  notes: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

interface ReassignAssetModalProps {
  open: boolean;
  onClose: () => void;
  assignmentId: string;
  assetId: string;
}

export function ReassignAssetModal({ open, onClose, assignmentId, assetId }: ReassignAssetModalProps) {
  const reassign = useReassignAssignment();
  const { data: employees } = useEmployees({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    await reassign.mutateAsync({ assignmentId, newEmployee: values.newEmployee, notes: values.notes, assetId });
    reset();
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title="Reassign asset">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="newEmployee">New employee</Label>
          <Select id="newEmployee" {...register('newEmployee')}>
            <option value="">Select employee</option>
            {employees?.items.map((e) => (
              <option key={e._id} value={e._id}>
                {e.name} ({e.employeeId})
              </option>
            ))}
          </Select>
          {errors.newEmployee && (
            <p className="text-xs text-[var(--destructive)]">{errors.newEmployee.message}</p>
          )}
        </div>
        {reassign.isError && (
          <p className="text-sm text-[var(--destructive)]">{(reassign.error as Error).message}</p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={reassign.isPending}>
            {reassign.isPending ? 'Reassigning…' : 'Reassign'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
