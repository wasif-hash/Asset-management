import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { usePagination } from '@/hooks/usePagination';
import type { AssetAssignment } from '@/types/assignment.types';
import { useAssignments } from '../hooks/useAssignments';

export function AssignmentsPage() {
  const { page, limit, setPage } = usePagination();
  const { data, isLoading } = useAssignments({ page, limit });

  const columns: Column<AssetAssignment>[] = [
    { header: 'Asset', render: (a) => `${a.asset?.assetId} — ${a.asset?.name}` },
    { header: 'Employee', render: (a) => a.employee?.name ?? '—' },
    { header: 'Assigned', render: (a) => new Date(a.assignedDate).toLocaleDateString() },
    { header: 'Returned', render: (a) => (a.returnDate ? new Date(a.returnDate).toLocaleDateString() : '—') },
    { header: 'Status', render: (a) => <Badge tone={a.status}>{a.status}</Badge> },
  ];

  return (
    <div>
      <PageHeader title="Asset Assignments" />
      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(a) => a._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
