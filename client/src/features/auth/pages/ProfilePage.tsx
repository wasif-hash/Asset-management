import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/authStore';
import { useUpdateProfile, useChangePassword } from '../hooks/useAuth';
import { changePasswordSchema, type ChangePasswordFormValues } from '../schemas/auth.schema';

const profileSchema = z.object({
  name: z.string().min(2, 'Minimum 2 characters'),
  email: z.string().email('Enter a valid email'),
});
type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  return (
    <div className="space-y-8">
      <PageHeader title="Profile" />

      <form
        onSubmit={profileForm.handleSubmit((values) => updateProfile.mutate(values))}
        className="max-w-md space-y-4"
      >
        <h2 className="text-sm font-medium text-[var(--muted-foreground)]">Account details</h2>
        <div className="space-y-1">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...profileForm.register('name')} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...profileForm.register('email')} />
        </div>
        {updateProfile.isSuccess && <p className="text-sm text-emerald-600">Profile updated.</p>}
        <Button type="submit" disabled={updateProfile.isPending}>
          {updateProfile.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </form>

      <form
        onSubmit={passwordForm.handleSubmit((values) => {
          changePassword.mutate(values, { onSuccess: () => passwordForm.reset() });
        })}
        className="max-w-md space-y-4 border-t border-[var(--border)] pt-8"
      >
        <h2 className="text-sm font-medium text-[var(--muted-foreground)]">Change password</h2>
        <div className="space-y-1">
          <Label htmlFor="currentPassword">Current password</Label>
          <Input id="currentPassword" type="password" {...passwordForm.register('currentPassword')} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="newPassword">New password</Label>
          <Input id="newPassword" type="password" {...passwordForm.register('newPassword')} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input id="confirmPassword" type="password" {...passwordForm.register('confirmPassword')} />
        </div>
        {changePassword.isError && (
          <p className="text-sm text-[var(--destructive)]">{(changePassword.error as Error).message}</p>
        )}
        {changePassword.isSuccess && <p className="text-sm text-emerald-600">Password changed.</p>}
        <Button type="submit" disabled={changePassword.isPending}>
          {changePassword.isPending ? 'Updating…' : 'Change password'}
        </Button>
      </form>
    </div>
  );
}
