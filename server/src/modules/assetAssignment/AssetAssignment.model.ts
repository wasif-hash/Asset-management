import { Schema, model, Document, Types } from 'mongoose';
import { ASSIGNMENT_STATUS, AssignmentStatus } from '../../core/config/constants';

export interface AssetAssignmentDocument extends Document {
  asset: Types.ObjectId;
  employee: Types.ObjectId;
  team?: Types.ObjectId;
  assignedDate: Date;
  returnDate?: Date;
  assignedBy: Types.ObjectId;
  returnedBy?: Types.ObjectId;
  status: AssignmentStatus;
  notes?: string;
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const assetAssignmentSchema = new Schema<AssetAssignmentDocument>(
  {
    asset: { type: Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    employee: { type: Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
    team: { type: Schema.Types.ObjectId, ref: 'Team' },
    assignedDate: { type: Date, default: Date.now },
    returnDate: { type: Date },
    assignedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    returnedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: Object.values(ASSIGNMENT_STATUS),
      default: ASSIGNMENT_STATUS.ACTIVE,
      index: true,
    },
    notes: { type: String, trim: true },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

assetAssignmentSchema.index(
  { asset: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: 'ACTIVE', isDeleted: false } }
);

export const AssetAssignment = model<AssetAssignmentDocument>('AssetAssignment', assetAssignmentSchema);
