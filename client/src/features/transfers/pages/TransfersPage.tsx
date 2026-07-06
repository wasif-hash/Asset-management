import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { usePagination } from '@/hooks/usePagination';
import type { AssetTransfer } from '@/types/transfer.types';
import { useTransfers } from '../hooks/useTransfers';

export function TransfersPage() {
  const { page, limit, setPage } = usePagination();
  const { data, isLoading } = useTransfers({ page, limit });

  const columns: Column<AssetTransfer>[] = [
    { header: 'Asset', render: (t) => `${t.asset?.assetId} — ${t.asset?.name}` },
    { header: 'From', render: (t) => t.fromEmployee?.name ?? '—' },
    { header: 'To', render: (t) => t.toEmployee?.name ?? '—' },
    { header: 'Date', render: (t) => new Date(t.transferDate).toLocaleDateString() },
    { header: 'Reason', render: (t) => t.reason },
  ];

  return (
    <div>
      <PageHeader title="Asset Transfers" />
      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(t) => t._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
