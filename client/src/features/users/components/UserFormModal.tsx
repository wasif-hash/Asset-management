import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useCreateUser } from '../hooks/useUsers';

const userSchema = z.object({
  name: z.string().min(2, 'Minimum 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Minimum 8 characters'),
  role: z.enum(['SUPER_ADMIN', 'IT_ADMIN']),
});
type UserFormValues = z.infer<typeof userSchema>;

interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function UserFormModal({ open, onClose }: UserFormModalProps) {
  const createUser = useCreateUser();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: { role: 'IT_ADMIN' },
  });

  const onSubmit = async (values: UserFormValues) => {
    await createUser.mutateAsync(values);
    reset();
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title="Create user">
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
          <Label htmlFor="password">Temporary password</Label>
          <Input id="password" type="password" {...register('password')} />
          {errors.password && <p className="text-xs text-[var(--destructive)]">{errors.password.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="role">Role</Label>
          <Select id="role" {...register('role')}>
            <option value="IT_ADMIN">IT Admin</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </Select>
        </div>
        {createUser.isError && (
          <p className="text-sm text-[var(--destructive)]">{(createUser.error as Error).message}</p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createUser.isPending}>
            {createUser.isPending ? 'Creating…' : 'Create'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
