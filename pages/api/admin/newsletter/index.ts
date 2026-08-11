import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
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
        { email: { $regex: String(search).trim(), $options: 'i' } },
        { firstName: { $regex: String(search).trim(), $options: 'i' } },
        { lastName: { $regex: String(search).trim(), $options: 'i' } },
        { phone: { $regex: String(search).trim(), $options: 'i' } },
        { hospitalName: { $regex: String(search).trim(), $options: 'i' } }
      ];
    }

    const total = await Newsletter.countDocuments(filter);
    const subscribers = await Newsletter.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const stats = {
      total: await Newsletter.countDocuments(),
      active: await Newsletter.countDocuments({ status: 'active' }),
      unsubscribed: await Newsletter.countDocuments({ status: 'unsubscribed' }),
      pending: await Newsletter.countDocuments({ status: 'pending' }),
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
    };

    res.status(200).json({
      success: true,
      data: subscribers,
      total,
      stats
    });

  } catch (error) {
    console.error('Admin newsletter API error:', error);
    res.status(500).json({
      success: false,
      message: 'Abonelikler yüklenirken hata oluştu'
    });
  }
}
