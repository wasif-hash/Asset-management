import { DataTable, type Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import type { AssetAssignment } from '@/types/assignment.types';
import { useAssignmentHistory } from '../hooks/useAssignments';

export function AssignmentHistoryTable({ assetId }: { assetId: string }) {
  const { data, isLoading } = useAssignmentHistory(assetId);

  const columns: Column<AssetAssignment>[] = [
    { header: 'Employee', render: (a) => a.employee?.name ?? '—' },
    { header: 'Team', render: (a) => a.team?.name ?? '—' },
    { header: 'Assigned', render: (a) => new Date(a.assignedDate).toLocaleDateString() },
    { header: 'Returned', render: (a) => (a.returnDate ? new Date(a.returnDate).toLocaleDateString() : '—') },
    { header: 'Status', render: (a) => <Badge tone={a.status}>{a.status}</Badge> },
  ];

  return (
    <DataTable columns={columns} rows={data ?? []} rowKey={(a) => a._id} isLoading={isLoading} emptyMessage="No assignment history yet." />
  );
}
