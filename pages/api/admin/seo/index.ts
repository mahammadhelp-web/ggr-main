import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import SEO from '../../../../models/SEO';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        let seoSettings = await SEO.findOne();
        
        // If no SEO settings exist, create default ones
        if (!seoSettings) {
          seoSettings = await SEO.create({
            pageTitle: 'GGR - Tədqiqat və İnnovasiya Mərkəzi',
            metaDescription: 'GGR tədqiqat və innovasiya mərkəzi - elmi tədqiqatlar, layihələr və elmi nailiyyətlər',
            keywords: ['tədqiqat', 'innovasiya', 'elmi', 'layihə', 'GGR'],
            ogTitle: 'GGR - Tədqiqat və İnnovasiya Mərkəzi',
            ogDescription: 'GGR tədqiqat və innovasiya mərkəzi - elmi tədqiqatlar, layihələr və elmi nailiyyətlər',
            ogImage: '/images/og-image.jpg',
            canonicalUrl: 'https://ggr.az',
            robots: 'index, follow'
          });
        }

        res.status(200).json({ success: true, data: seoSettings });
      } catch (error) {
        console.error('Error fetching SEO settings:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch SEO settings' });
      }
      break;

    case 'PUT':
      try {
        const { pageTitle, metaDescription, keywords, ogTitle, ogDescription, ogImage, canonicalUrl, robots } = req.body;

        // Validate required fields
        if (!pageTitle || !metaDescription || !ogTitle || !ogDescription || !canonicalUrl) {
          return res.status(400).json({ 
            success: false, 
            error: 'Missing required fields' 
          });
        }

        // Validate lengths
        if (pageTitle.length > 60) {
          return res.status(400).json({ 
            success: false, 
            error: 'Page title must be 60 characters or less' 
          });
        }

        if (metaDescription.length > 160) {
          return res.status(400).json({ 
            success: false, 
            error: 'Meta description must be 160 characters or less' 
          });
        }

        let seoSettings = await SEO.findOne();
        
        if (seoSettings) {
          // Update existing settings
          seoSettings.pageTitle = pageTitle;
          seoSettings.metaDescription = metaDescription;
          seoSettings.keywords = keywords;
          seoSettings.ogTitle = ogTitle;
          seoSettings.ogDescription = ogDescription;
          seoSettings.ogImage = ogImage;
          seoSettings.canonicalUrl = canonicalUrl;
          seoSettings.robots = robots;
          
          await seoSettings.save();
        } else {
          // Create new settings
          seoSettings = await SEO.create({
            pageTitle,
            metaDescription,
            keywords,
            ogTitle,
            ogDescription,
            ogImage,
            canonicalUrl,
            robots
          });
        }

        res.status(200).json({ success: true, data: seoSettings });
      } catch (error) {
        console.error('Error updating SEO settings:', error);
        res.status(500).json({ success: false, error: 'Failed to update SEO settings' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'PUT']);
      res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }
}
