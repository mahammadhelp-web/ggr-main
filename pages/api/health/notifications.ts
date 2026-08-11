import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/mongodb';
import EventNotification from '../../../models/EventNotification';
import Newsletter from '../../../models/Newsletter';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ 
      success: false, 
      message: `Method ${req.method} not allowed` 
    });
  }

  try {
    await dbConnect();
    
    const stats = {
      notifications: {
        total: await EventNotification.countDocuments(),
        pending: await EventNotification.countDocuments({ status: 'pending' }),
        sent: await EventNotification.countDocuments({ status: 'sent' }),
        failed: await EventNotification.countDocuments({ status: 'failed' }),
        skipped: await EventNotification.countDocuments({ status: 'skipped' })
      },
      subscribers: {
        total: await Newsletter.countDocuments({ status: 'active' }),
        withEventNotifications: await Newsletter.countDocuments({ 
          status: 'active', 
          'preferences.eventNotifications': true 
        }),
        withWeeklyDigest: await Newsletter.countDocuments({ 
          status: 'active', 
          'preferences.weeklyDigest': true 
        }),
        withAnnouncements: await Newsletter.countDocuments({ 
          status: 'active', 
          'preferences.announcements': true 
        })
      },
      recentActivity: {
        lastNotificationSent: await EventNotification.findOne({ status: 'sent' }).sort({ notificationSentAt: -1 }),
        recentSubscriptions: await Newsletter.countDocuments({ 
          status: 'active',
          subscribedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
        }),
        recentUnsubscriptions: await Newsletter.countDocuments({ 
          status: 'unsubscribed',
          unsubscribedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
        })
      }
    };

    res.status(200).json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Health check API error:', error);
    res.status(500).json({
      success: false,
      message: 'Sistem durumu kontrol edilirken hata oluştu'
    });
  }
}
