export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AssetRequest {
  _id: string;
  requestId: string;
  asset: { _id: string; assetId: string; name: string };
  requestedFor: { _id: string; name: string; employeeId: string };
  reason: string;
  status: RequestStatus;
  requestedBy?: { _id: string; name: string };
  reviewedBy?: { _id: string; name: string };
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssetRequestInput {
  asset: string;
  requestedFor: string;
  reason: string;
}
