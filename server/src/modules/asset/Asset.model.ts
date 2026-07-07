import { Schema, model, Document, Types } from 'mongoose';
import { ASSET_STATUS, AssetStatus } from '../../core/config/constants';

export interface AssetAttachment {
  fileName: string;
  filePath: string;
  uploadedAt: Date;
}

export interface AssetDocument extends Document {
  assetId: string;
  name: string;
  category: Types.ObjectId;
  vendor: Types.ObjectId;
  serialNumber?: string;
  purchaseDate?: Date;
  purchaseCost?: number;
  warrantyExpiry?: Date;
  status: AssetStatus;
  location?: string;
  team?: Types.ObjectId;
  attachments: AssetAttachment[];
  notes?: string;
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const attachmentSchema = new Schema<AssetAttachment>(
  {
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const assetSchema = new Schema<AssetDocument>(
  {
    assetId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: 'AssetCategory', required: true, index: true },
    vendor: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    serialNumber: { type: String, trim: true, unique: true, sparse: true },
    purchaseDate: { type: Date },
    purchaseCost: { type: Number },
    warrantyExpiry: { type: Date },
    status: {
      type: String,
      enum: Object.values(ASSET_STATUS),
      default: ASSET_STATUS.AVAILABLE,
      index: true,
    },
    location: { type: String, trim: true },
    team: { type: Schema.Types.ObjectId, ref: 'Team' },
    attachments: { type: [attachmentSchema], default: [] },
    notes: { type: String, trim: true },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

assetSchema.index({ name: 'text', assetId: 'text', serialNumber: 'text' });

export const Asset = model<AssetDocument>('Asset', assetSchema);
