import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Form } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await dbConnect();
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Database connection failed' });
  }

  const { id } = req.query;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, message: 'Geçersiz kimlik' });
  }

  switch (req.method) {
    case 'PUT': {
      try {
        const { title, url, active, order } = req.body || {};
        const update: any = {};
        if (title !== undefined) update.title = title;
        if (url !== undefined) update.url = url;
        if (active !== undefined) update.active = !!active;
        if (order !== undefined) update.order = Number(order) || 0;

        const updated = await Form.findByIdAndUpdate(id, update, { new: true, runValidators: true });
        if (!updated) return res.status(404).json({ success: false, message: 'Kayıt bulunamadı' });
        return res.status(200).json({ success: true, data: updated });
      } catch (e: any) {
        return res.status(400).json({ success: false, message: e?.message || 'Güncellenemedi' });
      }
    }
    case 'DELETE': {
      try {
        const deleted = await Form.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Kayıt bulunamadı' });
        return res.status(200).json({ success: true, message: 'Silindi' });
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Silinemedi' });
      }
    }
    default: {
      res.setHeader('Allow', ['PUT', 'DELETE']);
      return res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  }
}


