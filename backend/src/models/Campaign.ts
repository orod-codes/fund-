import mongoose, { Document, Schema } from 'mongoose';

export interface ICampaign extends Document {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category: mongoose.Types.ObjectId;
  goalAmount: number;
  currentAmount: number;
  image?: string;
  images?: string[];
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  startDate: Date;
  endDate?: Date;
  createdBy: mongoose.Types.ObjectId;
  isVerified: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CampaignSchema = new Schema<ICampaign>(
  {
    title: {
      type: String,
      required: [true, 'Campaign title is required'],
      trim: true,
    },
    titleAr: {
      type: String,
      required: [true, 'Arabic campaign title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Campaign description is required'],
    },
    descriptionAr: {
      type: String,
      required: [true, 'Arabic campaign description is required'],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    goalAmount: {
      type: Number,
      required: [true, 'Goal amount is required'],
      min: [0, 'Goal amount must be positive'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, 'Current amount cannot be negative'],
    },
    image: {
      type: String,
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'paused', 'cancelled'],
      default: 'active',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
CampaignSchema.index({ status: 1, isFeatured: 1 });
CampaignSchema.index({ category: 1 });

export default mongoose.model<ICampaign>('Campaign', CampaignSchema);


