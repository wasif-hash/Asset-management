import { useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAsset, useUploadAttachment, useUpdateAsset } from '../hooks/useAssets';
import { useAssignmentHistory, useReturnAssignment } from '@/features/assignments/hooks/useAssignments';
import { AssignAssetModal } from '@/features/assignments/components/AssignAssetModal';
import { ReassignAssetModal } from '@/features/assignments/components/ReassignAssetModal';
import { AssignmentHistoryTable } from '@/features/assignments/components/AssignmentHistoryTable';
import { TransferAssetModal } from '@/features/transfers/components/TransferAssetModal';
import { TransferHistoryTable } from '@/features/transfers/components/TransferHistoryTable';
import { MaintenanceFormModal } from '@/features/maintenance/components/MaintenanceFormModal';
import { MaintenanceHistoryTable } from '@/features/maintenance/components/MaintenanceHistoryTable';

export function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: asset, isLoading } = useAsset(id);
  const uploadAttachment = useUploadAttachment();
  const updateAsset = useUpdateAsset();
  const returnAssignment = useReturnAssignment();
  const { data: assignmentHistory } = useAssignmentHistory(id);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [assignOpen, setAssignOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);

  if (isLoading) return <p>Loading…</p>;
  if (!asset) return <p>Asset not found.</p>;

  const activeAssignment = assignmentHistory?.find((a) => a.status === 'ACTIVE');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && id) {
      uploadAttachment.mutate({ id, file });
    }
    e.target.value = '';
  };

  const handleRetire = () => {
    if (id) updateAsset.mutate({ id, payload: { status: 'RETIRED' } });
  };

  return (
    <div>
      <PageHeader
        title={`${asset.assetId} — ${asset.name}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {asset.status === 'AVAILABLE' && <Button onClick={() => setAssignOpen(true)}>Assign</Button>}
            {asset.status === 'ASSIGNED' && activeAssignment && (
              <>
                <Button
                  variant="outline"
                  onClick={() => returnAssignment.mutate({ assignmentId: activeAssignment._id, assetId: id })}
                  disabled={returnAssignment.isPending}
                >
                  Return
                </Button>
                <Button variant="outline" onClick={() => setReassignOpen(true)}>
                  Reassign
                </Button>
                <Button variant="outline" onClick={() => setTransferOpen(true)}>
                  Transfer
                </Button>
              </>
            )}
            {asset.status !== 'RETIRED' && asset.status !== 'IN_MAINTENANCE' && (
              <Button variant="outline" onClick={() => setMaintenanceOpen(true)}>
                Schedule Maintenance
              </Button>
            )}
            {asset.status !== 'RETIRED' && (
              <Button variant="destructive" onClick={handleRetire} disabled={updateAsset.isPending}>
                Retire
              </Button>
            )}
            <Link to="/assets">
              <Button variant="outline">Back to assets</Button>
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="space-y-2 pt-4">
            <p>
              <span className="text-[var(--muted-foreground)]">Status: </span>
              <Badge tone={asset.status}>{asset.status.replace('_', ' ')}</Badge>
            </p>
            <p>
              <span className="text-[var(--muted-foreground)]">Category: </span>
              {asset.category?.name ?? '—'}
            </p>
            <p>
              <span className="text-[var(--muted-foreground)]">Vendor: </span>
              {asset.vendor?.name ?? '—'}
            </p>
            <p>
              <span className="text-[var(--muted-foreground)]">Team: </span>
              {asset.team?.name ?? '—'}
            </p>
            <p>
              <span className="text-[var(--muted-foreground)]">Serial number: </span>
              {asset.serialNumber ?? '—'}
            </p>
            <p>
              <span className="text-[var(--muted-foreground)]">Location: </span>
              {asset.location ?? '—'}
            </p>
            <p>
              <span className="text-[var(--muted-foreground)]">Notes: </span>
              {asset.notes ?? '—'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-[var(--muted-foreground)]">Attachments</h3>
              <Button size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploadAttachment.isPending}>
                {uploadAttachment.isPending ? 'Uploading…' : 'Upload file'}
              </Button>
              <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
            </div>
            <ul className="space-y-1 text-sm">
              {asset.attachments?.length ? (
                asset.attachments.map((att, idx) => (
                  <li key={idx} className="text-[var(--primary)]">
                    {att.fileName}
                  </li>
                ))
              ) : (
                <li className="text-[var(--muted-foreground)]">No attachments yet.</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 space-y-6">
        <div>
          <h3 className="mb-2 text-sm font-medium text-[var(--muted-foreground)]">Assignment History</h3>
          {id && <AssignmentHistoryTable assetId={id} />}
        </div>
        <div>
          <h3 className="mb-2 text-sm font-medium text-[var(--muted-foreground)]">Transfer History</h3>
          {id && <TransferHistoryTable assetId={id} />}
        </div>
        <div>
          <h3 className="mb-2 text-sm font-medium text-[var(--muted-foreground)]">Maintenance History</h3>
          {id && <MaintenanceHistoryTable assetId={id} />}
        </div>
      </div>

      {id && <AssignAssetModal open={assignOpen} onClose={() => setAssignOpen(false)} assetId={id} />}
      {id && activeAssignment && (
        <ReassignAssetModal
          open={reassignOpen}
          onClose={() => setReassignOpen(false)}
          assignmentId={activeAssignment._id}
          assetId={id}
        />
      )}
      {id && (
        <TransferAssetModal
          open={transferOpen}
          onClose={() => setTransferOpen(false)}
          assetId={id}
          currentEmployeeName={activeAssignment?.employee?.name}
        />
      )}
      {id && <MaintenanceFormModal open={maintenanceOpen} onClose={() => setMaintenanceOpen(false)} assetId={id} />}
    </div>
  );
}
