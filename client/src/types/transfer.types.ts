export interface AssetTransfer {
  _id: string;
  asset: { _id: string; assetId: string; name: string };
  fromEmployee: { _id: string; name: string; employeeId: string };
  toEmployee: { _id: string; name: string; employeeId: string };
  transferDate: string;
  reason: string;
  createdAt: string;
}

export interface AssetTransferInput {
  asset: string;
  toEmployee: string;
  reason: string;
}
