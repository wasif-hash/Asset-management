export type AssignmentStatus = 'ACTIVE' | 'RETURNED' | 'TRANSFERRED';

export interface AssetAssignment {
  _id: string;
  asset: { _id: string; assetId: string; name: string };
  employee: { _id: string; name: string; employeeId: string };
  team?: { _id: string; name: string };
  assignedDate: string;
  returnDate?: string;
  assignedBy?: { _id: string; name: string };
  returnedBy?: { _id: string; name: string };
  status: AssignmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssignAssetInput {
  asset: string;
  employee: string;
  notes?: string;
}
