import { useState } from 'react';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { MaintenanceRecord } from '@/types/maintenance.types';
import { useMaintenanceHistory } from '../hooks/useMaintenance';
import { UpdateMaintenanceModal } from './UpdateMaintenanceModal';

export function MaintenanceHistoryTable({ assetId }: { assetId: string }) {
  const { data, isLoading } = useMaintenanceHistory(assetId);
  const [editing, setEditing] = useState<MaintenanceRecord | null>(null);

  const columns: Column<MaintenanceRecord>[] = [
    { header: 'Vendor', render: (m) => m.vendor?.name ?? '—' },
    { header: 'Scheduled', render: (m) => new Date(m.scheduledDate).toLocaleDateString() },
    {
      header: 'Completed',
      render: (m) => (m.completionDate ? new Date(m.completionDate).toLocaleDateString() : '—'),
    },
    { header: 'Cost', render: (m) => (m.cost !== undefined ? `$${m.cost}` : '—') },
    { header: 'Status', render: (m) => <Badge tone={m.status}>{m.status.replace('_', ' ')}</Badge> },
    {
      header: 'Actions',
      render: (m) =>
        m.status === 'SCHEDULED' || m.status === 'IN_PROGRESS' ? (
          <Button size="sm" variant="outline" onClick={() => setEditing(m)}>
            Update
          </Button>
        ) : (
          <span className="text-xs text-[var(--muted-foreground)]">—</span>
        ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={data ?? []}
        rowKey={(m) => m._id}
        isLoading={isLoading}
        emptyMessage="No maintenance history yet."
      />
      {editing && (
        <UpdateMaintenanceModal open={!!editing} onClose={() => setEditing(null)} record={editing} assetId={assetId} />
      )}
    </>
  );
}
