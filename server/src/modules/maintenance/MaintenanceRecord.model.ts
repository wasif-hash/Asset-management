import { Schema, model, Document, Types } from 'mongoose';
import { MAINTENANCE_STATUS, MaintenanceStatus } from '../../core/config/constants';

export interface MaintenanceRecordDocument extends Document {
  asset: Types.ObjectId;
  vendor: Types.ObjectId;
  scheduledDate: Date;
  completionDate?: Date;
  cost?: number;
  status: MaintenanceStatus;
  remarks?: string;
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const maintenanceRecordSchema = new Schema<MaintenanceRecordDocument>(
  {
    asset: { type: Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    vendor: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true },
    scheduledDate: { type: Date, required: true },
    completionDate: { type: Date },
    cost: { type: Number },
    status: {
      type: String,
      enum: Object.values(MAINTENANCE_STATUS),
      default: MAINTENANCE_STATUS.SCHEDULED,
      index: true,
    },
    remarks: { type: String, trim: true },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const MaintenanceRecord = model<MaintenanceRecordDocument>(
  'MaintenanceRecord',
  maintenanceRecordSchema
);
