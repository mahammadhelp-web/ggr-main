import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../lib/mongodb';
import { Stats } from '../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await dbConnect();

    const { formId, title, url } = req.body || {};
    const userAgent = req.headers['user-agent'] || '';
    const referrer = req.headers.referer || req.headers.referrer || '';
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || '';

    await Stats.create({
      date: new Date(),
      pageViews: 1,
      uniqueVisitors: 1,
      page: `form_click:${formId || title || 'unknown'}`,
      referrer: typeof referrer === 'string' ? referrer : '',
      userAgent: typeof userAgent === 'string' ? userAgent : '',
      ip: typeof ip === 'string' ? ip : ''
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Forms click track error:', error);
    return res.status(500).json({ success: false, message: 'Sunucu hatası oluştu' });
  }
}


