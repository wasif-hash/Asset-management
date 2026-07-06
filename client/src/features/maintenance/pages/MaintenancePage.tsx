import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { usePagination } from '@/hooks/usePagination';
import type { MaintenanceRecord, MaintenanceStatus } from '@/types/maintenance.types';
import { useMaintenanceList } from '../hooks/useMaintenance';

export function MaintenancePage() {
  const { page, limit, setPage } = usePagination();
  const [status, setStatus] = useState<MaintenanceStatus | ''>('');
  const { data, isLoading } = useMaintenanceList({ page, limit, status: status || undefined });

  const columns: Column<MaintenanceRecord>[] = [
    { header: 'Asset', render: (m) => `${m.asset?.assetId} — ${m.asset?.name}` },
    { header: 'Vendor', render: (m) => m.vendor?.name ?? '—' },
    { header: 'Scheduled', render: (m) => new Date(m.scheduledDate).toLocaleDateString() },
    { header: 'Cost', render: (m) => (m.cost !== undefined ? `$${m.cost}` : '—') },
    { header: 'Status', render: (m) => <Badge tone={m.status}>{m.status.replace('_', ' ')}</Badge> },
  ];

  return (
    <div>
      <PageHeader title="Maintenance Records" />

      <div className="mb-4">
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as MaintenanceStatus | '')}
          className="max-w-xs"
        >
          <option value="">All statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(m) => m._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
