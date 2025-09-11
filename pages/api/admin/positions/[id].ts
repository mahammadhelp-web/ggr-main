import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Position, Team } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        const position = await Position.findById(id);
        if (!position) {
          return res.status(404).json({ message: 'Position not found' });
        }
        res.status(200).json(position);
      } catch (error) {
        console.error('Error fetching position:', error);
        res.status(500).json({ message: 'Internal server error' });
      }
      break;

    case 'PUT':
      try {
        const { name, order, description, isActive, isVisible } = req.body;

        // Validate required fields
        if (!name) {
          return res.status(400).json({ message: 'Position name is required' });
        }

        // Check if order already exists (excluding current position)
        if (order) {
          const existingPosition = await Position.findOne({ order, _id: { $ne: id } });
          if (existingPosition) {
            return res.status(400).json({ message: 'Position with this order already exists' });
          }
        }

        const position = await Position.findByIdAndUpdate(
          id,
          {
            name,
            order,
            description,
            isActive,
            isVisible
          },
          { new: true, runValidators: true }
        );

        if (!position) {
          return res.status(404).json({ message: 'Position not found' });
        }

        res.status(200).json(position);
      } catch (error) {
        console.error('Error updating position:', error);
        res.status(500).json({ message: 'Internal server error' });
      }
      break;

    case 'DELETE':
      try {
        const position = await Position.findByIdAndDelete(id);
        if (!position) {
          return res.status(404).json({ message: 'Position not found' });
        }
        res.status(200).json({ message: 'Position deleted successfully' });
      } catch (error) {
        console.error('Error deleting position:', error);
        res.status(500).json({ message: 'Internal server error' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
      res.status(405).json({ message: `Method ${req.method} not allowed` });
  }
}
