export type MaintenanceStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface MaintenanceRecord {
  _id: string;
  asset: { _id: string; assetId: string; name: string };
  vendor: { _id: string; name: string };
  scheduledDate: string;
  completionDate?: string;
  cost?: number;
  status: MaintenanceStatus;
  remarks?: string;
  createdAt: string;
}

export interface MaintenanceInput {
  asset: string;
  vendor: string;
  scheduledDate: string;
  remarks?: string;
}

export interface UpdateMaintenanceInput {
  status?: MaintenanceStatus;
  cost?: number;
  completionDate?: string;
  remarks?: string;
}
