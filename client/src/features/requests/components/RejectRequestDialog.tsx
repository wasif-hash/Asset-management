import { useState } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useRejectRequest } from '../hooks/useRequests';

interface RejectRequestDialogProps {
  open: boolean;
  requestId: string | null;
  onClose: () => void;
}

export function RejectRequestDialog({ open, requestId, onClose }: RejectRequestDialogProps) {
  const [reason, setReason] = useState('');
  const rejectRequest = useRejectRequest();

  const handleSubmit = async () => {
    if (!requestId || reason.trim().length < 3) return;
    await rejectRequest.mutateAsync({ id: requestId, rejectionReason: reason });
    setReason('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="Reject request">
      <div className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="rejectionReason">Rejection reason</Label>
          <textarea
            id="rejectionReason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="flex min-h-16 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={reason.trim().length < 3 || rejectRequest.isPending}
            onClick={handleSubmit}
          >
            {rejectRequest.isPending ? 'Rejecting…' : 'Reject'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
