import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Form } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await dbConnect();
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Database connection failed' });
  }

  switch (req.method) {
    case 'GET': {
      try {
        const { page = '1', limit = '50', q } = req.query;
        const pageNum = Math.max(parseInt(String(page)), 1);
        const limitNum = Math.min(Math.max(parseInt(String(limit)), 1), 100);
        const filter: any = {};
        if (q && String(q).trim()) {
          filter.title = { $regex: String(q).trim(), $options: 'i' };
        }
        const total = await Form.countDocuments(filter);
        const forms = await Form.find(filter)
          .sort({ createdAt: -1 })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum);
        return res.status(200).json({ success: true, data: forms, total });
      } catch (e) {
        return res.status(500).json({ success: false, message: 'Kayıtlar yüklenemedi' });
      }
    }
    case 'POST': {
      try {
        const { title, url, active = true, order = 0 } = req.body || {};
        if (!title || !url) {
          return res.status(400).json({ success: false, message: 'Başlık ve bağlantı gerekli' });
        }
        const created = await Form.create({ title, url, active: !!active, order: Number(order) || 0 });
        return res.status(201).json({ success: true, data: created });
      } catch (e: any) {
        return res.status(400).json({ success: false, message: e?.message || 'Kayıt oluşturulamadı' });
      }
    }
    default: {
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  }
}


