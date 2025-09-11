import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../lib/mongodb';
import { Form } from '../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await dbConnect();

    const forms = await Form.find({ active: true })
      .sort({ order: 1, createdAt: -1 })
      .select({ title: 1, url: 1, order: 1, active: 1, createdAt: 1 });

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=60');
    return res.status(200).json({ success: true, data: forms });
  } catch (error) {
    console.error('Forms API error:', error);
    return res.status(500).json({ success: false, message: 'Sunucu hatası oluştu' });
  }
}


