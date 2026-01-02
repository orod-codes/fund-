import mongoose, { Document, Schema } from 'mongoose';

export interface IDonation extends Document {
  campaign: mongoose.Types.ObjectId;
  donorName: string;
  donorEmail?: string;
  donorPhone?: string;
  amount: number;
  paymentMethod: 'card' | 'bank_transfer' | 'other';
  paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
  transactionId?: string;
  isAnonymous: boolean;
  message?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DonationSchema = new Schema<IDonation>(
  {
    campaign: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
      required: [true, 'Campaign is required'],
    },
    donorName: {
      type: String,
      required: [true, 'Donor name is required'],
      trim: true,
    },
    donorEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    donorPhone: {
      type: String,
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Donation amount is required'],
      min: [0.01, 'Donation amount must be greater than 0'],
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'bank_transfer', 'other'],
      required: [true, 'Payment method is required'],
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    transactionId: {
      type: String,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    message: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
DonationSchema.index({ campaign: 1, createdAt: -1 });
DonationSchema.index({ paymentStatus: 1 });

// Middleware to update campaign amount when donation is completed (only on new donations)
DonationSchema.post('save', async function (doc) {
  try {
    // Only update if this is a new donation with completed status
    // Status changes are handled in the controller to avoid double counting
    if (this.isNew && doc.paymentStatus === 'completed') {
      const Campaign = mongoose.model('Campaign');
      await Campaign.findByIdAndUpdate(doc.campaign, {
        $inc: { currentAmount: doc.amount },
      });
    }
  } catch (error) {
    console.error('Error updating campaign amount:', error);
  }
});

export default mongoose.model<IDonation>('Donation', DonationSchema);

