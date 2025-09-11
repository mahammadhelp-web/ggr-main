import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../lib/mongodb';
import SiteSettings from '../../models/SiteSettings';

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
    
    // Get site settings (only one document should exist)
    const settings = await SiteSettings.findOne({});
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Sayt parametrləri tapılmadı'
      });
    }

    // Return only public fields (exclude sensitive information)
    const publicSettings = {
      siteName: settings.siteName,
      siteDescription: settings.siteDescription,
      logo: settings.logo,
      favicon: settings.favicon,
      contactEmail: settings.contactEmail,
      contactPhone: settings.contactPhone,
      address: settings.address,
      socialMedia: settings.socialMedia,
      maintenance: {
        isMaintenanceMode: settings.maintenance.isMaintenanceMode,
        maintenanceMessage: settings.maintenance.maintenanceMessage
      }
    };

    res.status(200).json({ 
      success: true, 
      data: publicSettings 
    });
  } catch (error) {
    console.error('Error fetching public site settings:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Sayt parametrləri yüklənərkən xəta baş verdi'
    });
  }
}
