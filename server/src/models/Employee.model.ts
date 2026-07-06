import { Schema, model, Document, Types } from 'mongoose';

export interface EmployeeDocument extends Document {
  employeeId: string;
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  team?: Types.ObjectId;
  isActive: boolean;
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const employeeSchema = new Schema<EmployeeDocument>(
  {
    employeeId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    designation: { type: String, trim: true },
    team: { type: Schema.Types.ObjectId, ref: 'Team' },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

employeeSchema.index(
  { email: 1, isDeleted: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false, email: { $type: 'string' } } }
);

export const Employee = model<EmployeeDocument>('Employee', employeeSchema);
