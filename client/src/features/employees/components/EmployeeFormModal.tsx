import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { Employee } from '@/types/employee.types';
import { useTeams } from '@/features/teams/hooks/useTeams';
import { useCreateEmployee, useUpdateEmployee } from '../hooks/useEmployees';

const employeeSchema = z.object({
  name: z.string().min(2, 'Minimum 2 characters'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  designation: z.string().optional(),
  team: z.string().optional(),
});
type EmployeeFormValues = z.infer<typeof employeeSchema>;

interface EmployeeFormModalProps {
  open: boolean;
  onClose: () => void;
  employee?: Employee | null;
}

export function EmployeeFormModal({ open, onClose, employee }: EmployeeFormModalProps) {
  const isEdit = !!employee;
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const { data: teams } = useTeams({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    values: {
      name: employee?.name ?? '',
      email: employee?.email ?? '',
      phone: employee?.phone ?? '',
      designation: employee?.designation ?? '',
      team: employee?.team ?? '',
    },
  });

  const isPending = createEmployee.isPending || updateEmployee.isPending;

  const onSubmit = async (values: EmployeeFormValues) => {
    const payload = { ...values, team: values.team || undefined };
    if (isEdit) {
      await updateEmployee.mutateAsync({ id: employee!._id, payload });
    } else {
      await createEmployee.mutateAsync(payload);
    }
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title={isEdit ? 'Edit employee' : 'Create employee'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...register('email')} />
          {errors.email && <p className="text-xs text-[var(--destructive)]">{errors.email.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register('phone')} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="designation">Designation</Label>
          <Input id="designation" {...register('designation')} />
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
