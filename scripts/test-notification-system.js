const { MongoClient } = require('mongodb');
require('dotenv').config();

async function testNotificationSystem() {
  const client = new MongoClient(process.env.MONGODB_URI);
  
  try {
    await client.connect();
    console.log('✅ MongoDB bağlantısı başarılı');
    
    const db = client.db();
    
    // Test Newsletter collection
    const newsletterCollection = db.collection('newsletters');
    const newsletterCount = await newsletterCollection.countDocuments();
    console.log(`📧 Newsletter collection: ${newsletterCount} kayıt`);
    
    // Test EventNotification collection
    const eventNotificationCollection = db.collection('eventnotifications');
    const eventNotificationCount = await eventNotificationCollection.countDocuments();
    console.log(`🔔 EventNotification collection: ${eventNotificationCount} kayıt`);
    
    // Test indexes
    const newsletterIndexes = await newsletterCollection.indexes();
    console.log('📧 Newsletter indexes:', newsletterIndexes.map(idx => idx.name));
    
    const eventNotificationIndexes = await eventNotificationCollection.indexes();
    console.log('🔔 EventNotification indexes:', eventNotificationIndexes.map(idx => idx.name));
    
    console.log('\n✅ Notification sistemi test edildi!');
    
  } catch (error) {
    console.error('❌ Test hatası:', error);
  } finally {
    await client.close();
  }
}

testNotificationSystem();
