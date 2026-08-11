import mongoose, { Document, Schema } from 'mongoose';

export interface INewsletter extends Document {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  hospitalName: string;
  status: 'active' | 'unsubscribed' | 'pending';
  subscribedAt: Date;
  unsubscribedAt?: Date;
  source: string;
  ipAddress?: string;
  userAgent?: string;
  preferences: {
    eventNotifications: boolean;
    weeklyDigest: boolean;
    announcements: boolean;
  };
  lastNotificationSent?: Date;
  notificationCount: number;
}

const NewsletterSchema = new Schema<INewsletter>({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  hospitalName: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'unsubscribed', 'pending'],
    default: 'active'
  },
  subscribedAt: {
    type: Date,
    default: Date.now
  },
  unsubscribedAt: Date,
  source: {
    type: String,
    default: 'website'
  },
  ipAddress: String,
  userAgent: String,
  preferences: {
    eventNotifications: {
      type: Boolean,
      default: true
    },
    weeklyDigest: {
      type: Boolean,
      default: true
    },
    announcements: {
      type: Boolean,
      default: true
    }
  },
  lastNotificationSent: Date,
  notificationCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

export default mongoose.models.Newsletter || mongoose.model<INewsletter>('Newsletter', NewsletterSchema);
