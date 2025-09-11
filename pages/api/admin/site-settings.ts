import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/mongodb';
import SiteSettings from '../../../models/SiteSettings';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        // Get site settings (only one document should exist)
        let settings = await SiteSettings.findOne({});
        
        if (!settings) {
          // Create default settings if none exist
          const defaultSettings = {
            siteName: 'Site Adı',
            siteDescription: 'Site açıklaması buraya gelecek',
            logo: '',
            favicon: '',
            contactEmail: 'info@example.com',
            contactPhone: '',
            address: '',
            socialMedia: {
              facebook: '',
              twitter: '',
              instagram: '',
              linkedin: '',
              youtube: ''
            },
            analytics: {
              googleAnalyticsId: '',
              facebookPixelId: '',
              googleTagManager: ''
            },
            maintenance: {
              isMaintenanceMode: false,
              maintenanceMessage: 'Site bakımda. Lütfen bekleyin.'
            }
          };
          
          settings = await SiteSettings.create(defaultSettings);
        }

        res.status(200).json({ success: true, data: settings });
      } catch (error) {
        console.error('Error fetching site settings:', error);
        res.status(500).json({ 
          success: false, 
          message: 'Site parametreleri yüklenirken hata oluştu',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
      break;

    case 'PUT':
      try {
        const updateData = req.body;
        
        // Validate required fields
        if (!updateData.siteName || !updateData.contactEmail) {
          return res.status(400).json({
            success: false,
            message: 'Site adı ve email adresi gerekli'
          });
        }

        // Validate email format
        if (updateData.contactEmail && !updateData.contactEmail.includes('@')) {
          return res.status(400).json({
            success: false,
            message: 'Geçerli bir email adresi girin'
          });
        }

        // Find existing settings or create new ones
        let settings = await SiteSettings.findOne({});
        
        if (settings) {
          // Update existing settings
          settings = await SiteSettings.findOneAndUpdate(
            { _id: settings._id },
            updateData,
            { new: true, runValidators: true }
          );
        } else {
          // Create new settings
          settings = await SiteSettings.create(updateData);
        }

        res.status(200).json({ 
          success: true, 
          data: settings,
          message: 'Site parametreleri başarıyla kaydedildi'
        });
      } catch (error) {
        console.error('Error updating site settings:', error);
        
        // Handle validation errors
        if (error instanceof Error && error.name === 'ValidationError') {
          return res.status(400).json({
            success: false,
            message: 'Veriler doğru girilmedi',
            error: error.message
          });
        }

        res.status(500).json({ 
          success: false, 
          message: 'Site parametreleri kaydedilirken hata oluştu',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'PUT']);
      res.status(405).json({ 
        success: false, 
        message: 'Method not allowed' 
      });
      break;
  }
}
