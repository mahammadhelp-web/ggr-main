require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
}

// Site Settings data
const siteSettings = {
  siteName: 'Genç Girişimsel Radyologlar',
  siteDescription: 'Genç Girişimsel Radyologlar Derneği, radyoloji alanında yüksek profesyonel standartları sağlayan deneyimli uzmanlardan oluşmaktadır.',
  logo: '/images/logo.png',
  favicon: '/images/favicon.ico',
  contactEmail: 'info@ggrd.org.tr',
  contactPhone: '+90 (212) 555 0123',
  address: 'İstanbul, Türkiye',
  socialMedia: {
    facebook: 'https://facebook.com/ggrd',
    twitter: 'https://twitter.com/ggrd',
    instagram: 'https://instagram.com/ggrd',
    linkedin: 'https://linkedin.com/company/ggrd',
    youtube: 'https://youtube.com/ggrd'
  },
  analytics: {
    googleAnalyticsId: 'G-XXXXXXXXXX',
    facebookPixelId: 'XXXXXXXXXX',
    googleTagManager: 'GTM-XXXXXXX'
  },
  maintenance: {
    isMaintenanceMode: false,
    maintenanceMessage: 'Sayt yenilənir. Zəhmət olmasa bir az gözləyin.'
  }
};

// SEO Settings data
const seoSettings = {
  title: 'Genç Girişimsel Radyologlar - Profesyonel Radyoloji Hizmetleri',
  description: 'Genç Girişimsel Radyologlar Derneği, radyoloji alanında yüksek profesyonel standartları sağlayan deneyimli uzmanlardan oluşmaktadır.',
  keywords: 'radyoloji, girişimsel radyoloji, nanovasküler, nöroradyoloji, periferik vasküler, türkiye',
  ogTitle: 'Genç Girişimsel Radyologlar - Profesyonel Radyoloji Hizmetleri',
  ogDescription: 'Genç Girişimsel Radyologlar Derneği, radyoloji alanında yüksek profesyonel standartları sağlayan deneyimli uzmanlardan oluşmaktadır.',
  ogImage: '/images/og-image.jpg',
  ogUrl: 'https://ggrd.org.tr',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Genç Girişimsel Radyologlar - Profesyonel Radyoloji Hizmetleri',
  twitterDescription: 'Genç Girişimsel Radyologlar Derneği, radyoloji alanında yüksek profesyonel standartları sağlayan deneyimli uzmanlardan oluşmaktadır.',
  twitterImage: '/images/twitter-image.jpg',
  canonicalUrl: 'https://ggrd.org.tr',
  robots: 'index, follow',
  author: 'Genç Girişimsel Radyologlar Derneği',
  language: 'tr',
  geoRegion: 'TR',
  geoPosition: '41.0082;28.9784',
  icbm: '41.0082, 28.9784'
};

// Initialize function
async function initializeSettings() {
  try {
    await connectDB();

    // Initialize Site Settings
    console.log('⚙️ Initializing Site Settings...');
    const SiteSettings = mongoose.model('SiteSettings', new mongoose.Schema({}, { strict: false }));
    
    // Clear existing site settings
    await SiteSettings.deleteMany({});
    
    // Insert new site settings
    const siteResult = await SiteSettings.create(siteSettings);
    console.log('✅ Site Settings initialized successfully');

    // Initialize SEO Settings
    console.log('🔍 Initializing SEO Settings...');
    const SEO = mongoose.model('SEO', new mongoose.Schema({}, { strict: false }));
    
    // Clear existing SEO settings
    await SEO.deleteMany({});
    
    // Insert new SEO settings
    const seoResult = await SEO.create(seoSettings);
    console.log('✅ SEO Settings initialized successfully');

    console.log('\n🎉 All settings initialized successfully!');
    console.log('\n📊 Settings summary:');
    console.log(`- Site Settings: ✅`);
    console.log(`- SEO Settings: ✅`);

  } catch (error) {
    console.error('❌ Error initializing settings:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the initialization function
initializeSettings();
