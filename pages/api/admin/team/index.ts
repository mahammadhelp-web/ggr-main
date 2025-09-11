import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import { Team, Position } from '../../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  
  
  try {
    await dbConnect();
    
  } catch (dbError) {
    console.error('Team API: Database connection failed:', dbError);
    return res.status(500).json({ message: 'Database connection failed' });
  }

  switch (req.method) {
    case 'GET':
      try {
        // First, ensure we have positions
        let positions = await Position.find({}).sort({ order: 1 });
        
        // If no positions exist, return empty array
        if (positions.length === 0) {
          return res.status(200).json([]);
        }

        const teams = await Team.find({ isActive: true })
          .populate('position', 'name')
          .sort({ order: 1, createdAt: -1 });
        
        // If no team members exist, seed with default data
        if (teams.length === 0) {
          try {
            // Find the correct positions by name
            const nanovaskulerPosition = positions.find(pos => pos.name.includes('Nanovasküler'));
            const nororadyolojiPosition = positions.find(pos => pos.name.includes('Nöroradyoloji'));
            const periferikPosition = positions.find(pos => pos.name.includes('Periferik'));
            
            if (!nanovaskulerPosition || !nororadyolojiPosition || !periferikPosition) {
              return res.status(200).json([]);
            }
            
            const defaultTeamMembers = [
              {
                name: 'Dr. Ahmet Yılmaz',
                position: nanovaskulerPosition._id,
                bio: '15 yıllık deneyimi ile nanovasküler girişimsel radyolojik prosedürler alanında uzman. Modern teknolojilerin uygulanması için eğitim programları düzenler.',
                image: '',
                email: 'ahmet.yilmaz@ggr.az',
                phone: '+994 50 123 45 67',
                socialMedia: {
                  linkedin: 'https://linkedin.com/in/ahmet-yilmaz',
                  website: 'https://ahmet-yilmaz.az'
                },
                order: 1,
                isActive: true
              },
              {
                name: 'Dr. Fatma Demir',
                position: nanovaskulerPosition._id,
                bio: 'Profesyonel nanovasküler radyoloji alanında 12 yıl deneyimi. Özellikle vasküler tanı ve tedavi alanında uzman.',
                image: '',
                email: 'fatma.demir@ggr.az',
                phone: '+994 50 234 56 78',
                socialMedia: {
                  linkedin: 'https://linkedin.com/in/fatma-demir'
                },
                order: 2,
                isActive: true
              },
              {
                name: 'Dr. Mehmet Kaya',
                position: nororadyolojiPosition._id,
                bio: 'Nöroradyoloji alanında 18 yıl deneyimi. Beyin ve sinir sistemi vasküler hastalıkları konusunda uzman.',
                image: '',
                email: 'mehmet.kaya@ggr.az',
                phone: '+994 50 345 67 89',
                socialMedia: {
                  linkedin: 'https://linkedin.com/in/mehmet-kaya',
                  website: 'https://mehmet-kaya.az'
                },
                order: 1,
                isActive: true
              },
              {
                name: 'Dr. Ayşe Özkan',
                position: nororadyolojiPosition._id,
                bio: 'Nöroradyoloji ve vasküler girişimsel radyoloji alanında 14 yıl deneyimi. İnme tedavisi konusunda uzman.',
                image: '',
                email: 'ayse.ozkan@ggr.az',
                phone: '+994 50 456 78 90',
                socialMedia: {
                  linkedin: 'https://linkedin.com/in/ayse-ozkan'
                },
                order: 2,
                isActive: true
              },
              {
                name: 'Dr. Mustafa Arslan',
                position: periferikPosition._id,
                bio: 'Periferik vasküler hastalıklar alanında 16 yıl deneyimi. Bacak ve kol damar hastalıkları konusunda uzman.',
                image: '',
                email: 'mustafa.arslan@ggr.az',
                phone: '+994 50 567 89 01',
                socialMedia: {
                  linkedin: 'https://linkedin.com/in/mustafa-arslan',
                  website: 'https://mustafa-arslan.az'
                },
                order: 1,
                isActive: true
              },
              {
                name: 'Dr. Zeynep Çelik',
                position: periferikPosition._id,
                bio: 'Periferik vasküler girişimsel radyoloji alanında 13 yıl deneyimi. Diyabetik ayak sendromu konusunda uzman.',
                image: '',
                email: 'zeynep.celik@ggr.az',
                phone: '+994 50 678 90 12',
                socialMedia: {
                  linkedin: 'https://linkedin.com/in/zeynep-celik'
                },
                order: 2,
                isActive: true
              }
            ];
            
            await Team.insertMany(defaultTeamMembers);
            
            // Fetch the newly created teams
            const newTeams = await Team.find({})
              .populate('position', 'name')
              .sort({ order: 1, createdAt: -1 });
            return res.status(200).json(newTeams);
          } catch (seedError) {
            console.error('Team API: Error creating default team members:', seedError);
            return res.status(200).json([]);
          }
        }
        
        res.status(200).json(teams);
      } catch (error) {
        console.error('Team API: Error fetching teams:', error);
        res.status(200).json([]);
      }
      break;

    case 'POST':
      try {
        const { name, position, bio, image, email, phone, socialMedia, order, isActive } = req.body;
        
        if (!name || !position || !bio) {
          return res.status(400).json({ message: 'Name, position, and bio are required' });
        }

        const newTeamMember = new Team({
          name,
          position,
          bio,
          image: image || '',
          email,
          phone,
          socialMedia,
          order: order || 1,
          isActive: isActive !== undefined ? isActive : true
        });

        const savedTeamMember = await newTeamMember.save();
        res.status(201).json(savedTeamMember);
      } catch (error) {
        console.error('Team API: Error creating team member:', error);
        res.status(500).json({ message: 'Error creating team member' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ message: `Method ${req.method} Not Allowed` });
  }
}
