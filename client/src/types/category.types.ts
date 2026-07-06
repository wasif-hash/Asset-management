export interface AssetCategory {
  _id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssetCategoryInput {
  name: string;
  description?: string;
}
