import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Position } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  
  
  try {
    await dbConnect();
    
  } catch (dbError) {
    console.error('Positions API: Database connection failed:', dbError);
    return res.status(500).json({ message: 'Database connection failed' });
  }

  switch (req.method) {
    case 'GET':
      try {
        const positions = await Position.find({})
          .sort({ order: 1 })
          .select('-__v');
        
        // If no positions exist, seed with default data
        if (positions.length === 0) {
          try {
            const defaultPositions = [
              {
                name: 'Nanovasküler Girişimsel Radyoloji Danışmanları',
                order: 1,
                description: 'Nanovasküler girişimsel radyolojik prosedürler alanında uzmanlar',
                isActive: true,
                isVisible: true
              },
              {
                name: 'Nöroradyoloji - Vasküler Girişimsel Radyoloji Danışmanları',
                order: 2,
                description: 'Beyin ve sinir sistemi vasküler hastalıkları alanında uzmanlar',
                isActive: true,
                isVisible: true
              },
              {
                name: 'Periferik - Vasküler Girişimsel Radyoloji Danışmanları',
                order: 3,
                description: 'Periferik vasküler hastalıklar alanında uzmanlar',
                isActive: true,
                isVisible: true
              }
            ];
            
            await Position.insertMany(defaultPositions);
            const seededPositions = await Position.find({}).sort({ order: 1 }).select('-__v');
            return res.status(200).json(seededPositions);
          } catch (seedError) {
            console.error('Positions API: Error seeding default positions:', seedError);
            return res.status(200).json([]);
          }
        }
        
        // Check if we have the correct default positions, if not, recreate them
        const hasDefaultPositions = positions.some(pos => 
          pos.name.includes('Nanovasküler') || 
          pos.name.includes('Nöroradyoloji') || 
          pos.name.includes('Periferik')
        );
        
        if (!hasDefaultPositions) {
          try {
            // Clear existing positions
            await Position.deleteMany({});
            
            // Create new default positions
            const defaultPositions = [
              {
                name: 'Nanovasküler Girişimsel Radyoloji Danışmanları',
                order: 1,
                description: 'Nanovasküler girişimsel radyolojik prosedürler alanında uzmanlar',
                isActive: true,
                isVisible: true
              },
              {
                name: 'Nöroradyoloji - Vasküler Girişimsel Radyoloji Danışmanları',
                order: 2,
                description: 'Beyin ve sinir sistemi vasküler hastalıkları alanında uzmanlar',
                isActive: true,
                isVisible: true
              },
              {
                name: 'Periferik - Vasküler Girişimsel Radyoloji Danışmanları',
                order: 3,
                description: 'Periferik vasküler hastalıklar alanında uzmanlar',
                isActive: true,
                isVisible: true
              }
            ];
            
            await Position.insertMany(defaultPositions);
            const newPositions = await Position.find({}).sort({ order: 1 }).select('-__v');
            return res.status(200).json(newPositions);
          } catch (recreateError) {
            console.error('Positions API: Error recreating default positions:', recreateError);
          }
        }
        
        res.status(200).json(positions);
      } catch (error) {
        console.error('Positions API: Error fetching positions:', error);
        res.status(200).json([]);
      }
      break;

    case 'POST':
      try {
        const { name, order, description, isActive, isVisible } = req.body;
        
        if (!name || order === undefined) {
          return res.status(400).json({ message: 'Name and order are required' });
        }

        const newPosition = new Position({
          name,
          order,
          description,
          isActive: isActive !== undefined ? isActive : true,
          isVisible: isVisible !== undefined ? isVisible : true
        });

        const savedPosition = await newPosition.save();
        res.status(201).json(savedPosition);
      } catch (error) {
        console.error('Positions API: Error creating position:', error);
        res.status(500).json({ message: 'Error creating position' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ message: `Method ${req.method} Not Allowed` });
  }
}
