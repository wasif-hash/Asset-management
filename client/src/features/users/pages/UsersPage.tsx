import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { usePagination } from '@/hooks/usePagination';
import { useAuthStore } from '@/store/authStore';
import type { User } from '@/types/auth.types';
import { useUsers, useDeleteUser } from '../hooks/useUsers';
import { UserFormModal } from '../components/UserFormModal';

export function UsersPage() {
  const role = useAuthStore((s) => s.user?.role);
  const { page, limit, setPage } = usePagination();
  const [formOpen, setFormOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const { data, isLoading } = useUsers({ page, limit });

  if (role !== 'SUPER_ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }
  const deleteUser = useDeleteUser();

  const columns: Column<User>[] = [
    { header: 'Name', render: (u) => u.name },
    { header: 'Email', render: (u) => u.email },
    { header: 'Role', render: (u) => u.role },
    { header: 'Status', render: (u) => (u.isActive ? 'Active' : 'Inactive') },
    {
      header: 'Actions',
      render: (u) => (
        <Button size="sm" variant="destructive" onClick={() => setDeletingUser(u)}>
          Delete
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Users" actions={<Button onClick={() => setFormOpen(true)}>New User</Button>} />

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(u) => u._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />

      <UserFormModal open={formOpen} onClose={() => setFormOpen(false)} />

      <ConfirmDialog
        open={!!deletingUser}
        title="Delete user"
        message={`Are you sure you want to delete "${deletingUser?.name}"?`}
        onCancel={() => setDeletingUser(null)}
        loading={deleteUser.isPending}
        onConfirm={async () => {
          if (deletingUser) {
            await deleteUser.mutateAsync(deletingUser._id);
            setDeletingUser(null);
          }
        }}
      />
    </div>
  );
}
