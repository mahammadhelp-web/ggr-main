import mongoose, { Document, Schema } from 'mongoose';

export interface IEventNotification extends Document {
  eventId: string; // Unique identifier from ICS
  title: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  location?: string;
  url?: string;
  meetLink?: string;
  status: 'pending' | 'sent' | 'failed' | 'skipped';
  notificationSentAt?: Date;
  retryCount: number;
  lastRetryAt?: Date;
  errorMessage?: string;
  subscribersNotified: number;
  createdAt: Date;
  updatedAt: Date;
}

const EventNotificationSchema = new Schema<IEventNotification>({
  eventId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  startDate: {
    type: Date,
    required: true,
    index: true
  },
  endDate: Date,
  location: String,
  url: String,
  meetLink: String,
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed', 'skipped'],
    default: 'pending',
    index: true
  },
  notificationSentAt: Date,
  retryCount: {
    type: Number,
    default: 0
  },
  lastRetryAt: Date,
  errorMessage: String,
  subscribersNotified: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for efficient queries
EventNotificationSchema.index({ eventId: 1, status: 1 });
EventNotificationSchema.index({ startDate: 1, status: 1 });
EventNotificationSchema.index({ createdAt: -1 });
EventNotificationSchema.index({ status: 1, retryCount: 1 });

export default mongoose.models.EventNotification || mongoose.model<IEventNotification>('EventNotification', EventNotificationSchema);
