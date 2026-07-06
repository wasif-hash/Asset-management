import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Team } from '@/types/team.types';
import { useCreateTeam, useUpdateTeam } from '../hooks/useTeams';

const teamSchema = z.object({
  name: z.string().min(2, 'Minimum 2 characters'),
  description: z.string().optional(),
});
type TeamFormValues = z.infer<typeof teamSchema>;

interface TeamFormModalProps {
  open: boolean;
  onClose: () => void;
  team?: Team | null;
}

export function TeamFormModal({ open, onClose, team }: TeamFormModalProps) {
  const isEdit = !!team;
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TeamFormValues>({
    resolver: zodResolver(teamSchema),
    values: { name: team?.name ?? '', description: team?.description ?? '' },
  });

  const isPending = createTeam.isPending || updateTeam.isPending;

  const onSubmit = async (values: TeamFormValues) => {
    if (isEdit) {
      await updateTeam.mutateAsync({ id: team!._id, payload: values });
    } else {
      await createTeam.mutateAsync(values);
    }
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title={isEdit ? 'Edit team' : 'Create team'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="description">Description</Label>
          <Input id="description" {...register('description')} />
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
