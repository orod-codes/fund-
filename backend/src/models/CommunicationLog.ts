import mongoose, { Document, Schema } from 'mongoose';

export interface ICommunicationLog extends Document {
  donorEmail: string;
  type: 'email' | 'call' | 'meeting' | 'promise' | 'other';
  subject?: string;
  content: string;
  outcome?: string;
  followUpDate?: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CommunicationLogSchema = new Schema<ICommunicationLog>(
  {
    donorEmail: {
      type: String,
      required: [true, 'Donor email is required'],
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['email', 'call', 'meeting', 'promise', 'other'],
      required: [true, 'Communication type is required'],
    },
    subject: {
      type: String,
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
    },
    outcome: {
      type: String,
      trim: true,
    },
    followUpDate: {
      type: Date,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
CommunicationLogSchema.index({ donorEmail: 1, createdAt: -1 });
CommunicationLogSchema.index({ type: 1, createdAt: -1 });

export default mongoose.model<ICommunicationLog>('CommunicationLog', CommunicationLogSchema);


