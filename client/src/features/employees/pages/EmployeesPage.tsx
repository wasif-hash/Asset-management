import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { Button } from '@/components/ui/button';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import type { Employee } from '@/types/employee.types';
import { useEmployees, useDeleteEmployee } from '../hooks/useEmployees';
import { EmployeeFormModal } from '../components/EmployeeFormModal';

export function EmployeesPage() {
  const { page, limit, setPage } = usePagination();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);

  const { data, isLoading } = useEmployees({ page, limit, search: debouncedSearch });
  const deleteEmployee = useDeleteEmployee();

  const columns: Column<Employee>[] = [
    { header: 'Employee ID', render: (e) => e.employeeId },
    { header: 'Name', render: (e) => e.name },
    { header: 'Email', render: (e) => e.email ?? '—' },
    { header: 'Designation', render: (e) => e.designation ?? '—' },
    { header: 'Status', render: (e) => (e.isActive ? 'Active' : 'Inactive') },
    {
      header: 'Actions',
      render: (e) => (
        <RoleGuard allow={['SUPER_ADMIN']}>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditingEmployee(e);
                setFormOpen(true);
              }}
            >
              Edit
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setDeletingEmployee(e)}>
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
        title="Employees"
        actions={
          <RoleGuard allow={['SUPER_ADMIN']}>
            <Button
              onClick={() => {
                setEditingEmployee(null);
                setFormOpen(true);
              }}
            >
              New Employee
            </Button>
          </RoleGuard>
        }
      />

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search employees…" />
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(e) => e._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />

      <EmployeeFormModal open={formOpen} onClose={() => setFormOpen(false)} employee={editingEmployee} />

      <ConfirmDialog
        open={!!deletingEmployee}
        title="Delete employee"
        message={`Are you sure you want to delete "${deletingEmployee?.name}"?`}
        onCancel={() => setDeletingEmployee(null)}
        loading={deleteEmployee.isPending}
        onConfirm={async () => {
          if (deletingEmployee) {
            await deleteEmployee.mutateAsync(deletingEmployee._id);
            setDeletingEmployee(null);
          }
        }}
      />
    </div>
  );
}
