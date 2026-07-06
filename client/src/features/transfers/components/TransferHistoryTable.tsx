import { DataTable, type Column } from '@/components/shared/DataTable';
import type { AssetTransfer } from '@/types/transfer.types';
import { useTransferHistory } from '../hooks/useTransfers';

export function TransferHistoryTable({ assetId }: { assetId: string }) {
  const { data, isLoading } = useTransferHistory(assetId);

  const columns: Column<AssetTransfer>[] = [
    { header: 'From', render: (t) => t.fromEmployee?.name ?? '—' },
    { header: 'To', render: (t) => t.toEmployee?.name ?? '—' },
    { header: 'Date', render: (t) => new Date(t.transferDate).toLocaleDateString() },
    { header: 'Reason', render: (t) => t.reason },
  ];

  return (
    <DataTable columns={columns} rows={data ?? []} rowKey={(t) => t._id} isLoading={isLoading} emptyMessage="No transfer history yet." />
  );
}
