import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../schemas/auth.schema';
import { useResetPassword } from '../hooks/useAuth';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();
  const mutation = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    await mutation.mutateAsync({ token, newPassword: values.newPassword });
    navigate('/login');
  };

  if (!token) {
    return (
      <div className="flex min-h-svh items-center justify-center p-4 text-center">
        <p>
          Missing reset token. <Link to="/forgot-password" className="text-[var(--primary)]">Request a new link</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold">Reset password</h1>

        <div className="space-y-1">
          <Label htmlFor="newPassword">New password</Label>
          <Input id="newPassword" type="password" {...register('newPassword')} />
          {errors.newPassword && (
            <p className="text-xs text-[var(--destructive)]">{errors.newPassword.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
          {errors.confirmPassword && (
            <p className="text-xs text-[var(--destructive)]">{errors.confirmPassword.message}</p>
          )}
        </div>

        {mutation.isError && (
          <p className="text-sm text-[var(--destructive)]">{(mutation.error as Error).message}</p>
        )}

        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? 'Resetting…' : 'Reset password'}
        </Button>
      </form>
    </div>
  );
}
