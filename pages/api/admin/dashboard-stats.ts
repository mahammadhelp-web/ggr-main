import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/mongodb';
import { User, Team, Blog, Contact, Stats } from '../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    await dbConnect();

    // Get counts from all collections
    const [userCount, teamCount, blogCount, contactCount, unreadContactCount] = await Promise.all([
      User.countDocuments(),
      Team.countDocuments({ isActive: true }),
      Blog.countDocuments({ isPublished: true }),
      Contact.countDocuments(),
      Contact.countDocuments({ isRead: false })
    ]);

    // Calculate date ranges first
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    // Get recent activities and calculate percentage changes
    const [recentTeam, recentBlogs, recentContacts, previousWeekTeam, previousWeekBlogs, previousWeekContacts] = await Promise.all([
      // Recent team additions (last 7 days)
      Team.find({ 
        isActive: true, 
        createdAt: { $gte: sevenDaysAgo } 
      }).countDocuments(),
      
      // Recent blog posts (last 7 days)
      Blog.find({ 
        isPublished: true, 
        publishedAt: { $gte: sevenDaysAgo } 
      }).countDocuments(),
      
      // Recent contacts (last 7 days)
      Contact.find({ 
        createdAt: { $gte: sevenDaysAgo } 
      }).countDocuments(),
      
      // Previous week team additions
      Team.find({ 
        isActive: true, 
        createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo } 
      }).countDocuments(),
      
      // Previous week blog posts
      Blog.find({ 
        isPublished: true, 
        publishedAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo } 
      }).countDocuments(),
      
      // Previous week contacts
      Contact.find({ 
        createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo } 
      }).countDocuments()
    ]);

    // Get recent activities for display
    const recentActivities = await Promise.all([
      // Recent team additions
      Team.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(3)
        .select('name position createdAt'),
      
      // Recent blog posts
      Blog.find({ isPublished: true })
        .sort({ publishedAt: -1 })
        .limit(3)
        .select('title author publishedAt'),
      
      // Recent contacts
      Contact.find()
        .sort({ createdAt: -1 })
        .limit(3)
        .select('name subject createdAt isRead')
    ]);


    
    const [currentWeekStats, previousWeekStats] = await Promise.all([
      // Current week stats
      Stats.aggregate([
        {
          $match: {
            date: { $gte: sevenDaysAgo }
          }
        },
        {
          $group: {
            _id: null,
            pageViews: { $sum: "$pageViews" },
            uniqueVisitors: { $sum: "$uniqueVisitors" }
          }
        }
      ]),
      // Previous week stats
      Stats.aggregate([
        {
          $match: {
            date: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo }
          }
        },
        {
          $group: {
            _id: null,
            pageViews: { $sum: "$pageViews" },
            uniqueVisitors: { $sum: "$uniqueVisitors" }
          }
        }
      ])
    ]);

    // Calculate percentage changes
    const currentWeek = currentWeekStats[0] || { pageViews: 0, uniqueVisitors: 0 };
    const previousWeek = previousWeekStats[0] || { pageViews: 0, uniqueVisitors: 0 };
    
    const calculatePercentageChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    const visitorStats = await Stats.aggregate([
      {
        $match: {
          date: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          pageViews: { $sum: "$pageViews" },
          uniqueVisitors: { $sum: "$uniqueVisitors" }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const stats = {
      totalUsers: userCount,
      teamMembers: teamCount,
      publishedBlogs: blogCount,
      totalContacts: contactCount,
      unreadContacts: unreadContactCount,
      percentageChanges: {
        visitors: calculatePercentageChange(currentWeek.pageViews, previousWeek.pageViews),
        team: calculatePercentageChange(recentTeam, previousWeekTeam),
        blogs: calculatePercentageChange(recentBlogs, previousWeekBlogs),
        messages: calculatePercentageChange(recentContacts, previousWeekContacts)
      },
      recentActivities: {
        team: recentActivities[0],
        blogs: recentActivities[1],
        contacts: recentActivities[2]
      },
      visitorStats: visitorStats
    };

    res.status(200).json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}
