import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { Button } from '@/components/ui/button';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import type { Team } from '@/types/team.types';
import { useTeams, useDeleteTeam } from '../hooks/useTeams';
import { TeamFormModal } from '../components/TeamFormModal';

export function TeamsPage() {
  const { page, limit, setPage } = usePagination();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deletingTeam, setDeletingTeam] = useState<Team | null>(null);

  const { data, isLoading } = useTeams({ page, limit, search: debouncedSearch });
  const deleteTeam = useDeleteTeam();

  const columns: Column<Team>[] = [
    { header: 'Name', render: (t) => t.name },
    { header: 'Description', render: (t) => t.description ?? '—' },
    { header: 'Status', render: (t) => (t.isActive ? 'Active' : 'Inactive') },
    {
      header: 'Actions',
      render: (t) => (
        <RoleGuard allow={['SUPER_ADMIN']}>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditingTeam(t);
                setFormOpen(true);
              }}
            >
              Edit
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setDeletingTeam(t)}>
              Delete
            </Button>
          </div>
        </RoleGuard>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Teams"
        actions={
          <RoleGuard allow={['SUPER_ADMIN']}>
            <Button
              onClick={() => {
                setEditingTeam(null);
                setFormOpen(true);
              }}
            >
              New Team
            </Button>
          </RoleGuard>
        }
      />

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search teams…" />
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(t) => t._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />

      <TeamFormModal open={formOpen} onClose={() => setFormOpen(false)} team={editingTeam} />

      <ConfirmDialog
        open={!!deletingTeam}
        title="Delete team"
        message={`Are you sure you want to delete "${deletingTeam?.name}"?`}
        onCancel={() => setDeletingTeam(null)}
        loading={deleteTeam.isPending}
        onConfirm={async () => {
          if (deletingTeam) {
            await deleteTeam.mutateAsync(deletingTeam._id);
            setDeletingTeam(null);
          }
        }}
      />
    </div>
  );
}
