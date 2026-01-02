import mongoose, { Document, Schema } from 'mongoose';

export interface IDonorNote extends Document {
  donorEmail: string;
  note: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DonorNoteSchema = new Schema<IDonorNote>(
  {
    donorEmail: {
      type: String,
      required: [true, 'Donor email is required'],
      lowercase: true,
      trim: true,
    },
    note: {
      type: String,
      required: [true, 'Note is required'],
      trim: true,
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
DonorNoteSchema.index({ donorEmail: 1, createdAt: -1 });

export default mongoose.model<IDonorNote>('DonorNote', DonorNoteSchema);


