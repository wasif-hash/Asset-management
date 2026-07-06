import { Schema, model, Document, Types } from 'mongoose';

export interface TeamDocument extends Document {
  name: string;
  description?: string;
  isActive: boolean;
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const teamSchema = new Schema<TeamDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

teamSchema.index({ name: 1, isDeleted: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });

export const Team = model<TeamDocument>('Team', teamSchema);
