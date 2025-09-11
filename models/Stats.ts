import mongoose from 'mongoose';

export interface IStats {
  _id: string;
  date: Date;
  pageViews: number;
  uniqueVisitors: number;
  page: string;
  referrer?: string;
  userAgent?: string;
  ip?: string;
  createdAt: Date;
}

const statsSchema = new mongoose.Schema<IStats>({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  pageViews: {
    type: Number,
    default: 1
  },
  uniqueVisitors: {
    type: Number,
    default: 1
  },
  page: {
    type: String,
    required: true
  },
  referrer: {
    type: String
  },
  userAgent: {
    type: String
  },
  ip: {
    type: String
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
statsSchema.index({ date: 1, page: 1 });

export default mongoose.models.Stats || mongoose.model<IStats>('Stats', statsSchema);
