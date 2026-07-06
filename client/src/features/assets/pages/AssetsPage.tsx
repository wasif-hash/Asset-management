import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import type { Asset, AssetStatus } from '@/types/asset.types';
import { useAssets, useDeleteAsset } from '../hooks/useAssets';
import { AssetFormModal } from '../components/AssetFormModal';

export function AssetsPage() {
  const { page, limit, setPage } = usePagination();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [status, setStatus] = useState<AssetStatus | ''>('');
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deletingAsset, setDeletingAsset] = useState<Asset | null>(null);

  const { data, isLoading } = useAssets({
    page,
    limit,
    search: debouncedSearch,
    status: status || undefined,
  });
  const deleteAsset = useDeleteAsset();

  const columns: Column<Asset>[] = [
    {
      header: 'Asset ID',
      render: (a) => (
        <Link to={`/assets/${a._id}`} className="text-[var(--primary)]">
          {a.assetId}
        </Link>
      ),
    },
    { header: 'Name', render: (a) => a.name },
    { header: 'Category', render: (a) => a.category?.name ?? '—' },
    { header: 'Vendor', render: (a) => a.vendor?.name ?? '—' },
    { header: 'Status', render: (a) => <Badge tone={a.status}>{a.status.replace('_', ' ')}</Badge> },
    {
      header: 'Actions',
      render: (a) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingAsset(a);
              setFormOpen(true);
            }}
          >
            Edit
          </Button>
          <Button size="sm" variant="destructive" onClick={() => setDeletingAsset(a)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Assets"
        actions={
          <Button
            onClick={() => {
              setEditingAsset(null);
              setFormOpen(true);
            }}
          >
            New Asset
          </Button>
        }
      />

      <div className="mb-4 flex gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search assets…" />
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as AssetStatus | '')}
          className="max-w-xs"
        >
          <option value="">All statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_MAINTENANCE">In maintenance</option>
          <option value="RETIRED">Retired</option>
        </Select>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(a) => a._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />

      <AssetFormModal open={formOpen} onClose={() => setFormOpen(false)} asset={editingAsset} />

      <ConfirmDialog
        open={!!deletingAsset}
        title="Delete asset"
        message={`Are you sure you want to delete "${deletingAsset?.name}" (${deletingAsset?.assetId})?`}
        onCancel={() => setDeletingAsset(null)}
        loading={deleteAsset.isPending}
        onConfirm={async () => {
          if (deletingAsset) {
            await deleteAsset.mutateAsync(deletingAsset._id);
            setDeletingAsset(null);
          }
        }}
      />
    </div>
  );
}
