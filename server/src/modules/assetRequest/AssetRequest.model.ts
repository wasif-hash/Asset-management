import { Schema, model, Document, Types } from 'mongoose';
import { REQUEST_STATUS, RequestStatus } from '../../core/config/constants';

export interface AssetRequestDocument extends Document {
  requestId: string;
  asset: Types.ObjectId;
  requestedFor: Types.ObjectId;
  reason: string;
  status: RequestStatus;
  requestedBy: Types.ObjectId;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  rejectionReason?: string;
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const assetRequestSchema = new Schema<AssetRequestDocument>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    asset: { type: Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    requestedFor: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: Object.values(REQUEST_STATUS),
      default: REQUEST_STATUS.PENDING,
      index: true,
    },
    requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    rejectionReason: { type: String, trim: true },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const AssetRequest = model<AssetRequestDocument>('AssetRequest', assetRequestSchema);
