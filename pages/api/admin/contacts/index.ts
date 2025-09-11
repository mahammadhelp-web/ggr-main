import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Contact } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        const { page = 1, limit = 20, unread } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        
        let query = {};
        if (unread === 'true') {
          query = { isRead: false };
        }

        const [contacts, total] = await Promise.all([
          Contact.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
          Contact.countDocuments(query)
        ]);

        res.status(200).json({
          contacts,
          total,
          pages: Math.ceil(total / Number(limit)),
          currentPage: Number(page)
        });
      } catch (error) {
        res.status(500).json({ message: 'Error fetching contacts' });
      }
      break;

    case 'PUT':
      try {
        const { ids, isRead } = req.body;
        if (!ids || !Array.isArray(ids)) {
          return res.status(400).json({ message: 'Invalid request body' });
        }

        const result = await Contact.updateMany(
          { _id: { $in: ids } },
          { isRead }
        );

        res.status(200).json({ 
          message: `${result.modifiedCount} contacts updated successfully` 
        });
      } catch (error) {
        res.status(400).json({ message: 'Error updating contacts' });
      }
      break;

    default:
      res.status(405).json({ message: 'Method not allowed' });
  }
}
