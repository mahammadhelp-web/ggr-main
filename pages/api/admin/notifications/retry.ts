import { NextApiRequest, NextApiResponse } from 'next';
import { EventDetector } from '../../../../utils/eventDetector';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ 
      success: false, 
      message: `Method ${req.method} not allowed` 
    });
  }

  try {
    const detector = new EventDetector();
    await detector.retryFailedNotifications();

    res.status(200).json({
      success: true,
      message: 'Başarısız bildirimler yeniden deneniyor'
    });

  } catch (error) {
    console.error('Retry notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Bildirimler yeniden denenirken hata oluştu'
    });
  }
}
