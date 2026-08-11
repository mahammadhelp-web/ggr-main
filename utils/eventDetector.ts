import EventNotification from '../models/EventNotification';
import Newsletter from '../models/Newsletter';
import dbConnect from '../lib/mongodb';
import * as nodemailer from 'nodemailer';
import { EmailTemplate } from './emailTemplate';

type ParsedEvent = {
  id: string;
  title: string;
  description: string;
  start: string;
  end?: string;
  location?: string;
  url?: string;
  meetLink?: string;
};

export class EventDetector {
  private transporter: nodemailer.Transporter;
  private static processedEvents = new Set<string>();
  private static lastCleanup = Date.now();
  private metrics = {
    eventsProcessed: 0,
    emailsSent: 0,
    emailsFailed: 0,
    processingTime: 0
  };

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async detectNewEvents(events: ParsedEvent[]): Promise<void> {
    const startTime = Date.now();
    await dbConnect();

    // Cleanup old processed events every hour
    if (Date.now() - EventDetector.lastCleanup > 60 * 60 * 1000) {
      EventDetector.processedEvents.clear();
      EventDetector.lastCleanup = Date.now();
    }

    for (const event of events) {
      // Only process upcoming events (within next 30 days)
      const eventDate = new Date(event.start);
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      if (eventDate < now || eventDate > thirtyDaysFromNow) {
        continue;
      }

      // Check memory cache first
      if (EventDetector.processedEvents.has(event.id)) {
        continue;
      }

      // Check if this event was already processed
      const existingEvent = await EventNotification.findOne({ eventId: event.id });
      
      if (existingEvent) {
        EventDetector.processedEvents.add(event.id);
        console.log(`Event ${event.id} already processed, skipping...`);
        continue;
      }

      // Create new event notification record
      const eventNotification = new EventNotification({
        eventId: event.id,
        title: event.title,
        description: event.description,
        startDate: eventDate,
        endDate: event.end ? new Date(event.end) : undefined,
        location: event.location,
        url: event.url,
        meetLink: event.meetLink,
        status: 'pending'
      });

      await eventNotification.save();
      EventDetector.processedEvents.add(event.id);
      console.log(`New event detected: ${event.title} (${event.id})`);

      // Send notifications
      await this.sendEventNotifications(eventNotification);
    }

    this.metrics.eventsProcessed += events.length;
    this.metrics.processingTime += Date.now() - startTime;
    
    console.log('Event detection metrics:', this.metrics);
  }

  private async sendEventNotifications(eventNotification: any): Promise<void> {
    try {
      // Get active subscribers
      const subscribers = await Newsletter.find({ 
        status: 'active',
        'preferences.eventNotifications': true
      });

      if (subscribers.length === 0) {
        eventNotification.status = 'skipped';
        eventNotification.errorMessage = 'No active subscribers';
        await eventNotification.save();
        return;
      }

      // Limit to prevent overwhelming email service
      const maxEmailsPerHour = 100;
      const recentEmails = await this.getRecentEmailCount();
      
      if (recentEmails >= maxEmailsPerHour) {
        console.log('Email rate limit reached, queuing for later');
        eventNotification.status = 'pending';
        await eventNotification.save();
        return;
      }

      let successCount = 0;
      let errorCount = 0;

      // Send emails in batches to avoid overwhelming the email service
      const batchSize = 10;
      for (let i = 0; i < subscribers.length; i += batchSize) {
        const batch = subscribers.slice(i, i + batchSize);
        
        const promises = batch.map(subscriber => 
          this.sendEventEmail(subscriber.email, eventNotification)
        );

        const results = await Promise.allSettled(promises);
        
        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            successCount++;
          } else {
            errorCount++;
            console.error(`Failed to send email to ${batch[index].email}:`, result.reason);
          }
        });

        // Small delay between batches
        if (i + batchSize < subscribers.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      // Update event notification status
      if (successCount > 0) {
        eventNotification.status = 'sent';
        eventNotification.notificationSentAt = new Date();
        eventNotification.subscribersNotified = successCount;
      } else {
        eventNotification.status = 'failed';
        eventNotification.errorMessage = `Failed to send to all ${subscribers.length} subscribers`;
      }

      await eventNotification.save();

      // Update subscriber notification counts
      await Newsletter.updateMany(
        { status: 'active', 'preferences.eventNotifications': true },
        { 
          $inc: { notificationCount: 1 },
          $set: { lastNotificationSent: new Date() }
        }
      );

      this.metrics.emailsSent += successCount;
      this.metrics.emailsFailed += errorCount;

      console.log(`Event notifications sent: ${successCount} success, ${errorCount} failed`);

    } catch (error) {
      console.error('Error sending event notifications:', error);
      eventNotification.status = 'failed';
      eventNotification.errorMessage = error instanceof Error ? error.message : 'Unknown error';
      eventNotification.retryCount += 1;
      eventNotification.lastRetryAt = new Date();
      await eventNotification.save();
    }
  }

  private async sendEventEmail(email: string, event: any): Promise<void> {
    // Subscriber məlumatlarını al
    const subscriber = await Newsletter.findOne({ email: email.toLowerCase() });
    const subscriberName = subscriber ? `${subscriber.firstName} ${subscriber.lastName}` : 'Değerli Üyemiz';

    const eventDate = new Date(event.startDate);
    const formattedDate = eventDate.toLocaleDateString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const unsubscribeUrl = `${process.env.NEXTAUTH_URL || 'https://ggr.org.tr'}/unsubscribe?email=${encodeURIComponent(email)}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `🎉 Yeni Etkinlik: ${event.title}`,
      html: EmailTemplate.generateEventNotificationEmail({
        subscriberName,
        title: event.title,
        content: '',
        eventDate: formattedDate,
        location: event.location,
        meetLink: event.meetLink,
        description: event.description,
        buttonText: 'Etkinlik Detaylarını Gör',
        buttonUrl: event.url || (process.env.NEXTAUTH_URL || 'https://ggr.org.tr'),
        footerText: 'Bu e-posta GGR (Genç Girişimsel Radyologlar) tarafından gönderilmiştir.',
        unsubscribeUrl
      })
    };

    await this.transporter.sendMail(mailOptions);
  }

  private async getRecentEmailCount(): Promise<number> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return await EventNotification.countDocuments({
      status: 'sent',
      notificationSentAt: { $gte: oneHourAgo }
    });
  }

  async retryFailedNotifications(): Promise<void> {
    await dbConnect();

    const failedEvents = await EventNotification.find({
      status: 'failed',
      retryCount: { $lt: 3 }, // Max 3 retries
      $or: [
        { lastRetryAt: { $exists: false } },
        { lastRetryAt: { $lt: new Date(Date.now() - 60 * 60 * 1000) } } // Retry after 1 hour
      ]
    });

    for (const event of failedEvents) {
      console.log(`Retrying notification for event: ${event.title}`);
      await this.sendEventNotifications(event);
    }
  }
}
