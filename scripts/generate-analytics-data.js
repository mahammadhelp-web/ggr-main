const { MongoClient } = require('mongodb');

// MongoDB connection string - update this with your actual connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/website';

async function generateAnalyticsData() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db();
    const statsCollection = db.collection('stats');
    
    // Clear existing stats
    await statsCollection.deleteMany({});
    console.log('Cleared existing stats');
    
    // Generate data for the last 90 days
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 90);
    
    const pages = [
      '/',
      '/about',
      '/team',
      '/blog',
      '/contact',
      '/events',
      '/publications'
    ];
    
    const referrers = [
      'google.com',
      'facebook.com',
      'twitter.com',
      'instagram.com',
      'linkedin.com',
      'direct',
      'bing.com',
      'yahoo.com'
    ];
    
    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0.3 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (Android 11; Mobile; rv:68.0) Gecko/68.0 Firefox/88.0',
      'Mozilla/5.0 (iPad; CPU OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0.3 Mobile/15E148 Safari/604.1'
    ];
    
    const stats = [];
    
    // Generate daily stats
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const date = new Date(d);
      
      // Generate multiple entries per day for more realistic data
      const entriesPerDay = Math.floor(Math.random() * 20) + 10; // 10-30 entries per day
      
      for (let i = 0; i < entriesPerDay; i++) {
        const page = pages[Math.floor(Math.random() * pages.length)];
        const referrer = referrers[Math.floor(Math.random() * referrers.length)];
        const userAgent = userAgents[Math.floor(Math.random() * userAgents.length)];
        
        // Generate random time during the day
        const hour = Math.floor(Math.random() * 24);
        const minute = Math.floor(Math.random() * 60);
        const second = Math.floor(Math.random() * 60);
        
        const timestamp = new Date(date);
        timestamp.setHours(hour, minute, second, 0);
        
        // Generate realistic page views and unique visitors
        const pageViews = Math.floor(Math.random() * 50) + 1;
        const uniqueVisitors = Math.floor(Math.random() * 20) + 1;
        
        stats.push({
          date: timestamp,
          pageViews,
          uniqueVisitors,
          page,
          referrer: referrer === 'direct' ? '' : referrer,
          userAgent,
          ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          createdAt: timestamp
        });
      }
    }
    
    // Insert all stats
    if (stats.length > 0) {
      const result = await statsCollection.insertMany(stats);
      console.log(`Generated ${result.insertedCount} analytics records`);
    }
    
    console.log('Analytics data generation completed successfully!');
    
  } catch (error) {
    console.error('Error generating analytics data:', error);
  } finally {
    await client.close();
    console.log('Disconnected from MongoDB');
  }
}

// Run the script
generateAnalyticsData().catch(console.error);
