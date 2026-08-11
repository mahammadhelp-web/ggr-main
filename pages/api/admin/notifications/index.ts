import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import EventNotification from '../../../../models/EventNotification';
import Newsletter from '../../../../models/Newsletter';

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
    
    const { page = '1', limit = '50', status, search } = req.query;
    const pageNum = Math.max(parseInt(String(page)), 1);
    const limitNum = Math.min(Math.max(parseInt(String(limit)), 1), 100);
    
    const filter: any = {};
    
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    if (search && String(search).trim()) {
      filter.$or = [
        { title: { $regex: String(search).trim(), $options: 'i' } },
        { eventId: { $regex: String(search).trim(), $options: 'i' } }
      ];
    }

    const total = await EventNotification.countDocuments(filter);
    const notifications = await EventNotification.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const stats = {
      total: await EventNotification.countDocuments(),
      pending: await EventNotification.countDocuments({ status: 'pending' }),
      sent: await EventNotification.countDocuments({ status: 'sent' }),
      failed: await EventNotification.countDocuments({ status: 'failed' }),
      skipped: await EventNotification.countDocuments({ status: 'skipped' }),
      subscribers: {
        total: await Newsletter.countDocuments({ status: 'active' }),
        withEventNotifications: await Newsletter.countDocuments({ 
          status: 'active', 
          'preferences.eventNotifications': true 
        })
      }
    };

    res.status(200).json({
      success: true,
      data: notifications,
      total,
      stats
    });

  } catch (error) {
    console.error('Admin notifications API error:', error);
    res.status(500).json({
      success: false,
      message: 'Bildirimler yüklenirken hata oluştu'
    });
  }
}
