import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Blog } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        const { page = 1, limit = 10, published } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        
        let query = {};
        if (published !== undefined) {
          query = { isPublished: published === 'true' };
        }

        const [blogs, total] = await Promise.all([
          Blog.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
          Blog.countDocuments(query)
        ]);

        res.status(200).json({
          blogs,
          total,
          pages: Math.ceil(total / Number(limit)),
          currentPage: Number(page)
        });
      } catch (error) {
        res.status(500).json({ message: 'Error fetching blogs' });
      }
      break;

    case 'POST':
      try {
        const blog = new Blog(req.body);
        if (blog.isPublished) {
          blog.publishedAt = new Date();
        }
        await blog.save();
        res.status(201).json(blog);
      } catch (error) {
        res.status(400).json({ message: 'Error creating blog post' });
      }
      break;

    default:
      res.status(405).json({ message: 'Method not allowed' });
  }
}
