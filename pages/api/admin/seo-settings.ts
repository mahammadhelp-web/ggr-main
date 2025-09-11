import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/mongodb';
import SEOSettings from '../../../models/SEOSettings';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        // Get SEO settings (only one document should exist)
        let settings = await SEOSettings.findOne({});
        
        if (!settings) {
          // Create default settings if none exist
          const defaultSettings = {
            pageTitle: 'Site Başlığı',
            metaDescription: 'Site açıklaması buraya gelecek. Bu açıklama arama motorlarında görünecek.',
            keywords: ['anahtar', 'kelime', 'site'],
            ogTitle: 'Sosyal Medya Başlığı',
            ogDescription: 'Sosyal medyada paylaşıldığında görünecek açıklama',
            ogImage: '',
            canonicalUrl: 'https://example.com',
            robots: 'index, follow'
          };
          
          settings = await SEOSettings.create(defaultSettings);
        }

        res.status(200).json({ success: true, data: settings });
      } catch (error) {
        console.error('Error fetching SEO settings:', error);
        res.status(500).json({ 
          success: false, 
          message: 'SEO parametreleri yüklenirken hata oluştu',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
      break;

    case 'PUT':
      try {
        const updateData = req.body;
        
        // Validate required fields
        if (!updateData.pageTitle || !updateData.metaDescription) {
          return res.status(400).json({
            success: false,
            message: 'Sayfa başlığı ve meta açıklama gerekli'
          });
        }

        // Validate page title length
        if (updateData.pageTitle.length > 60) {
          return res.status(400).json({
            success: false,
            message: 'Sayfa başlığı 60 karakterden uzun olamaz'
          });
        }

        // Validate meta description length
        if (updateData.metaDescription.length > 160) {
          return res.status(400).json({
            success: false,
            message: 'Meta açıklama 160 karakterden uzun olamaz'
          });
        }

        // Find existing settings or create new ones
        let settings = await SEOSettings.findOne({});
        
        if (settings) {
          // Update existing settings
          settings = await SEOSettings.findOneAndUpdate(
            { _id: settings._id },
            updateData,
            { new: true, runValidators: true }
          );
        } else {
          // Create new settings
          settings = await SEOSettings.create(updateData);
        }

        res.status(200).json({ 
          success: true, 
          data: settings,
          message: 'SEO parametreleri başarıyla kaydedildi'
        });
      } catch (error) {
        console.error('Error updating SEO settings:', error);
        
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
          message: 'SEO parametreleri kaydedilirken hata oluştu',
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
