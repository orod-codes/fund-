import mongoose, { Document, Schema } from 'mongoose';

export interface IBlog extends Document {
  title: string;
  titleAr: string;
  content: string;
  contentAr: string;
  excerpt?: string;
  excerptAr?: string;
  image?: string;
  author: mongoose.Types.ObjectId;
  isPublished: boolean;
  publishedAt?: Date;
  views: number;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
    },
    titleAr: {
      type: String,
      required: [true, 'Arabic blog title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Blog content is required'],
    },
    contentAr: {
      type: String,
      required: [true, 'Arabic blog content is required'],
    },
    excerpt: {
      type: String,
      trim: true,
    },
    excerptAr: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
    },
    views: {
      type: Number,
      default: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
BlogSchema.index({ isPublished: 1, publishedAt: -1 });
BlogSchema.index({ tags: 1 });

export default mongoose.model<IBlog>('Blog', BlogSchema);


