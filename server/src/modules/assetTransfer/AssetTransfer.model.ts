import { Schema, model, Document, Types } from 'mongoose';

export interface AssetTransferDocument extends Document {
  asset: Types.ObjectId;
  fromEmployee: Types.ObjectId;
  toEmployee: Types.ObjectId;
  transferDate: Date;
  reason: string;
  transferredBy: Types.ObjectId;
  previousAssignment: Types.ObjectId;
  newAssignment: Types.ObjectId;
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const assetTransferSchema = new Schema<AssetTransferDocument>(
  {
    asset: { type: Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    fromEmployee: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    toEmployee: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    transferDate: { type: Date, default: Date.now },
    reason: { type: String, required: true, trim: true },
    transferredBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    previousAssignment: { type: Schema.Types.ObjectId, ref: 'AssetAssignment', required: true },
    newAssignment: { type: Schema.Types.ObjectId, ref: 'AssetAssignment', required: true },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const AssetTransfer = model<AssetTransferDocument>('AssetTransfer', assetTransferSchema);
