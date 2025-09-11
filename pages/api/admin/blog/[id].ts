import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Blog } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        const blog = await Blog.findById(id);
        if (!blog) {
          return res.status(404).json({ message: 'Blog post not found' });
        }
        res.status(200).json(blog);
      } catch (error) {
        res.status(500).json({ message: 'Error fetching blog post' });
      }
      break;

    case 'PUT':
      try {
        const updateData = { ...req.body };
        if (updateData.isPublished && !req.body.publishedAt) {
          updateData.publishedAt = new Date();
        }
        
        const blog = await Blog.findByIdAndUpdate(id, updateData, {
          new: true,
          runValidators: true
        });
        if (!blog) {
          return res.status(404).json({ message: 'Blog post not found' });
        }
        res.status(200).json(blog);
      } catch (error) {
        res.status(400).json({ message: 'Error updating blog post' });
      }
      break;

    case 'DELETE':
      try {
        const blog = await Blog.findByIdAndDelete(id);
        if (!blog) {
          return res.status(404).json({ message: 'Blog post not found' });
        }
        res.status(200).json({ message: 'Blog post deleted successfully' });
      } catch (error) {
        res.status(500).json({ message: 'Error deleting blog post' });
      }
      break;

    default:
      res.status(405).json({ message: 'Method not allowed' });
  }
}
