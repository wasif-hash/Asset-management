export type AssetStatus = 'AVAILABLE' | 'ASSIGNED' | 'IN_MAINTENANCE' | 'RETIRED';

export interface AssetRef {
  _id: string;
  name: string;
}

export interface AssetAttachment {
  fileName: string;
  filePath: string;
  uploadedAt: string;
}

export interface Asset {
  _id: string;
  assetId: string;
  name: string;
  category: AssetRef;
  vendor: AssetRef;
  team?: AssetRef;
  serialNumber?: string;
  purchaseDate?: string;
  purchaseCost?: number;
  warrantyExpiry?: string;
  status: AssetStatus;
  location?: string;
  notes?: string;
  attachments: AssetAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface AssetInput {
  name: string;
  category: string;
  vendor: string;
  team?: string;
  serialNumber?: string;
  purchaseDate?: string;
  purchaseCost?: number;
  warrantyExpiry?: string;
  status?: AssetStatus;
  location?: string;
  notes?: string;
}

export interface AssetListFilters {
  status?: AssetStatus;
  category?: string;
  vendor?: string;
}
