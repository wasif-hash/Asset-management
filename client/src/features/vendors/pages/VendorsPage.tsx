import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { Button } from '@/components/ui/button';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import type { Vendor } from '@/types/vendor.types';
import { useVendors, useDeleteVendor } from '../hooks/useVendors';
import { VendorFormModal } from '../components/VendorFormModal';

export function VendorsPage() {
  const { page, limit, setPage } = usePagination();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deletingVendor, setDeletingVendor] = useState<Vendor | null>(null);

  const { data, isLoading } = useVendors({ page, limit, search: debouncedSearch });
  const deleteVendor = useDeleteVendor();

  const columns: Column<Vendor>[] = [
    { header: 'Name', render: (v) => v.name },
    { header: 'Contact', render: (v) => v.contactPerson ?? '—' },
    { header: 'Email', render: (v) => v.email ?? '—' },
    { header: 'Phone', render: (v) => v.phone ?? '—' },
    {
      header: 'Actions',
      render: (v) => (
        <RoleGuard allow={['SUPER_ADMIN']}>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditingVendor(v);
                setFormOpen(true);
              }}
            >
              Edit
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setDeletingVendor(v)}>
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
        title="Vendors"
        actions={
          <RoleGuard allow={['SUPER_ADMIN']}>
            <Button
              onClick={() => {
                setEditingVendor(null);
                setFormOpen(true);
              }}
            >
              New Vendor
            </Button>
          </RoleGuard>
        }
      />

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search vendors…" />
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(v) => v._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />

      <VendorFormModal open={formOpen} onClose={() => setFormOpen(false)} vendor={editingVendor} />

      <ConfirmDialog
        open={!!deletingVendor}
        title="Delete vendor"
        message={`Are you sure you want to delete "${deletingVendor?.name}"?`}
        onCancel={() => setDeletingVendor(null)}
        loading={deleteVendor.isPending}
        onConfirm={async () => {
          if (deletingVendor) {
            await deleteVendor.mutateAsync(deletingVendor._id);
            setDeletingVendor(null);
          }
        }}
      />
    </div>
  );
}
