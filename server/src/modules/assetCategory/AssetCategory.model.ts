import { Schema, model, Document, Types } from 'mongoose';

export interface AssetCategoryDocument extends Document {
  name: string;
  description?: string;
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const assetCategorySchema = new Schema<AssetCategoryDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

assetCategorySchema.index(
  { name: 1, isDeleted: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false } }
);

export const AssetCategory = model<AssetCategoryDocument>('AssetCategory', assetCategorySchema);
