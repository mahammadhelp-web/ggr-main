import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Team } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  await dbConnect();

  switch (req.method) {
    case 'GET':
      try {
        const team = await Team.findById(id);
        if (!team) {
          return res.status(404).json({ message: 'Team member not found' });
        }
        res.status(200).json(team);
      } catch (error) {
        res.status(500).json({ message: 'Error fetching team member' });
      }
      break;

    case 'PUT':
      try {
        const updateData = req.body;
        
        // Prepare update object with proper structure
        const updateObject: any = {};
        
        if (updateData.name !== undefined) updateObject.name = updateData.name;
        if (updateData.position !== undefined) updateObject.position = updateData.position;
        if (updateData.bio !== undefined) updateObject.bio = updateData.bio;
        if (updateData.image !== undefined) updateObject.image = updateData.image;
        if (updateData.email !== undefined) updateObject.email = updateData.email;
        if (updateData.phone !== undefined) updateObject.phone = updateData.phone;
        if (updateData.order !== undefined) updateObject.order = updateData.order;
        if (updateData.isActive !== undefined) updateObject.isActive = updateData.isActive;
        
        // Handle social media fields
        if (
          updateData.linkedin !== undefined ||
          updateData.facebook !== undefined ||
          updateData.twitter !== undefined ||
          updateData.instagram !== undefined
        ) {
          updateObject.socialMedia = {};
          if (updateData.linkedin !== undefined) updateObject.socialMedia.linkedin = updateData.linkedin;
          if (updateData.facebook !== undefined) updateObject.socialMedia.facebook = updateData.facebook;
          if (updateData.twitter !== undefined) updateObject.socialMedia.twitter = updateData.twitter;
          if (updateData.instagram !== undefined) updateObject.socialMedia.instagram = updateData.instagram;
        }

        const team = await Team.findByIdAndUpdate(id, updateObject, {
          new: true,
          runValidators: true
        });
        
        if (!team) {
          return res.status(404).json({ message: 'Team member not found' });
        }
        res.status(200).json(team);
      } catch (error) {
        console.error('Error updating team member:', error);
        res.status(400).json({ message: 'Error updating team member' });
      }
      break;

    case 'DELETE':
      try {
        const team = await Team.findByIdAndDelete(id);
        if (!team) {
          return res.status(404).json({ message: 'Team member not found' });
        }
        res.status(200).json({ message: 'Team member deleted successfully' });
      } catch (error) {
        res.status(500).json({ message: 'Error deleting team member' });
      }
      break;

    default:
      res.status(405).json({ message: 'Method not allowed' });
  }
}
