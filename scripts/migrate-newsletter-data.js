const { MongoClient } = require('mongodb');
require('dotenv').config();

async function migrateNewsletterData() {
  const client = new MongoClient(process.env.MONGODB_URI);
  
  try {
    await client.connect();
    console.log('✅ MongoDB bağlantısı başarılı');
    
    const db = client.db();
    const newsletterCollection = db.collection('newsletters');
    
    // Mövcud abunəçiləri al
    const existingSubscribers = await newsletterCollection.find({}).toArray();
    console.log(`📧 Toplam ${existingSubscribers.length} abunəçi tapıldı`);
    
    if (existingSubscribers.length === 0) {
      console.log('ℹ️  Migrasiya ediləcək abunəçi yoxdur');
      return;
    }
    
    let migratedCount = 0;
    let skippedCount = 0;
    
    for (const subscriber of existingSubscribers) {
      // Əgər artıq firstName və lastName varsa, skip et
      if (subscriber.firstName && subscriber.lastName) {
        skippedCount++;
        continue;
      }
      
      // Email-dən ad-soyad çıxar
      const email = subscriber.email;
      const emailParts = email.split('@')[0];
      
      // Email-dən ad-soyad təxmin et
      let firstName = 'Üye';
      let lastName = 'Üye';
      
      if (emailParts.includes('.')) {
        const nameParts = emailParts.split('.');
        firstName = nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1);
        lastName = nameParts[1] ? nameParts[1].charAt(0).toUpperCase() + nameParts[1].slice(1) : 'Üye';
      } else if (emailParts.includes('_')) {
        const nameParts = emailParts.split('_');
        firstName = nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1);
        lastName = nameParts[1] ? nameParts[1].charAt(0).toUpperCase() + nameParts[1].slice(1) : 'Üye';
      } else {
        firstName = emailParts.charAt(0).toUpperCase() + emailParts.slice(1);
        lastName = 'Üye';
      }
      
      // Update et
      await newsletterCollection.updateOne(
        { _id: subscriber._id },
        {
          $set: {
            firstName: firstName,
            lastName: lastName,
            phone: subscriber.phone || null
          }
        }
      );
      
      migratedCount++;
      console.log(`✅ ${email} -> ${firstName} ${lastName}`);
    }
    
    console.log(`\n📊 Migrasiya nəticələri:`);
    console.log(`✅ Migrasiya edildi: ${migratedCount}`);
    console.log(`⏭️  Skip edildi: ${skippedCount}`);
    console.log(`📧 Toplam: ${existingSubscribers.length}`);
    
    console.log('\n✅ Newsletter migrasiyası tamamlandı!');
    
  } catch (error) {
    console.error('❌ Migrasiya hatası:', error);
  } finally {
    await client.close();
  }
}

migrateNewsletterData();
