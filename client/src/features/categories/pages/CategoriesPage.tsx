import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { Button } from '@/components/ui/button';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import type { AssetCategory } from '@/types/category.types';
import { useCategories, useDeleteCategory } from '../hooks/useCategories';
import { CategoryFormModal } from '../components/CategoryFormModal';

export function CategoriesPage() {
  const { page, limit, setPage } = usePagination();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [editingCategory, setEditingCategory] = useState<AssetCategory | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<AssetCategory | null>(null);

  const { data, isLoading } = useCategories({ page, limit, search: debouncedSearch });
  const deleteCategory = useDeleteCategory();

  const columns: Column<AssetCategory>[] = [
    { header: 'Name', render: (c) => c.name },
    { header: 'Description', render: (c) => c.description ?? '—' },
    {
      header: 'Actions',
      render: (c) => (
        <RoleGuard allow={['SUPER_ADMIN']}>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditingCategory(c);
                setFormOpen(true);
              }}
            >
              Edit
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setDeletingCategory(c)}>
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
        title="Asset Categories"
        actions={
          <RoleGuard allow={['SUPER_ADMIN']}>
            <Button
              onClick={() => {
                setEditingCategory(null);
                setFormOpen(true);
              }}
            >
              New Category
            </Button>
          </RoleGuard>
        }
      />

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search categories…" />
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(c) => c._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />

      <CategoryFormModal open={formOpen} onClose={() => setFormOpen(false)} category={editingCategory} />

      <ConfirmDialog
        open={!!deletingCategory}
        title="Delete category"
        message={`Are you sure you want to delete "${deletingCategory?.name}"?`}
        onCancel={() => setDeletingCategory(null)}
        loading={deleteCategory.isPending}
        onConfirm={async () => {
          if (deletingCategory) {
            await deleteCategory.mutateAsync(deletingCategory._id);
            setDeletingCategory(null);
          }
        }}
      />
    </div>
  );
}
