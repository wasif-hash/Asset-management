import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { usePagination } from '@/hooks/usePagination';
import type { AssetRequest, RequestStatus } from '@/types/request.types';
import { useRequests, useApproveRequest, useCancelRequest } from '../hooks/useRequests';
import { RequestFormModal } from '../components/RequestFormModal';
import { RejectRequestDialog } from '../components/RejectRequestDialog';

export function RequestsPage() {
  const { page, limit, setPage } = usePagination();
  const [status, setStatus] = useState<RequestStatus | ''>('');
  const [formOpen, setFormOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const { data, isLoading } = useRequests({ page, limit, status: status || undefined });
  const approveRequest = useApproveRequest();
  const cancelRequest = useCancelRequest();

  const columns: Column<AssetRequest>[] = [
    { header: 'Request ID', render: (r) => r.requestId },
    { header: 'Asset', render: (r) => `${r.asset?.assetId} — ${r.asset?.name}` },
    { header: 'Requested for', render: (r) => r.requestedFor?.name },
    { header: 'Reason', render: (r) => r.reason },
    { header: 'Status', render: (r) => <Badge tone={r.status}>{r.status}</Badge> },
    {
      header: 'Actions',
      render: (r) =>
        r.status === 'PENDING' ? (
          <div className="flex gap-2">
            <RoleGuard allow={['SUPER_ADMIN']}>
              <Button size="sm" onClick={() => approveRequest.mutate(r._id)} disabled={approveRequest.isPending}>
                Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={() => setRejectingId(r._id)}>
                Reject
              </Button>
            </RoleGuard>
            <Button size="sm" variant="outline" onClick={() => cancelRequest.mutate(r._id)}>
              Cancel
            </Button>
          </div>
        ) : (
          <span className="text-xs text-[var(--muted-foreground)]">
            {r.status === 'REJECTED' ? r.rejectionReason : '—'}
          </span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader title="Asset Requests" actions={<Button onClick={() => setFormOpen(true)}>New Request</Button>} />

      <div className="mb-4">
        <Select value={status} onChange={(e) => setStatus(e.target.value as RequestStatus | '')} className="max-w-xs">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </Select>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(r) => r._id}
        isLoading={isLoading}
        page={data?.meta.page}
        totalPages={data?.meta.totalPages}
        onPageChange={setPage}
      />

      <RequestFormModal open={formOpen} onClose={() => setFormOpen(false)} />
      <RejectRequestDialog open={!!rejectingId} requestId={rejectingId} onClose={() => setRejectingId(null)} />
    </div>
  );
}
