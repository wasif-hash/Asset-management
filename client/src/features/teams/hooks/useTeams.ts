import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { teamKeys } from '@/lib/queryKeys';
import type { ListParams } from '@/types/api.types';
import type { TeamInput } from '@/types/team.types';
import * as teamApi from '../api/team.api';

export function useTeams(params: ListParams) {
  return useQuery({
    queryKey: teamKeys.list(params),
    queryFn: () => teamApi.listTeams(params),
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TeamInput) => teamApi.createTeam(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teamKeys.all }),
  });
}

export function useUpdateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<TeamInput> }) =>
      teamApi.updateTeam(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teamKeys.all }),
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => teamApi.deleteTeam(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teamKeys.all }),
  });
}
