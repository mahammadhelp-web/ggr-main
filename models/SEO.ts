import mongoose, { Document, Schema } from 'mongoose';

export interface ISEO extends Document {
  pageTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robots: string;
  updatedAt: Date;
}

const SEOSchema = new Schema<ISEO>({
  pageTitle: {
    type: String,
    required: true,
    maxlength: 60,
    default: 'GGR - Tədqiqat və İnnovasiya Mərkəzi'
  },
  metaDescription: {
    type: String,
    required: true,
    maxlength: 160,
    default: 'GGR tədqiqat və innovasiya mərkəzi - elmi tədqiqatlar, layihələr və elmi nailiyyətlər'
  },
  keywords: {
    type: [String],
    default: ['tədqiqat', 'innovasiya', 'elmi', 'layihə', 'GGR']
  },
  ogTitle: {
    type: String,
    required: true,
    default: 'GGR - Tədqiqat və İnnovasiya Mərkəzi'
  },
  ogDescription: {
    type: String,
    required: true,
    default: 'GGR tədqiqat və innovasiya mərkəzi - elmi tədqiqatlar, layihələr və elmi nailiyyətlər'
  },
  ogImage: {
    type: String,
    default: '/images/og-image.jpg'
  },
  canonicalUrl: {
    type: String,
    required: true,
    default: 'https://ggr.az'
  },
  robots: {
    type: String,
    enum: ['index, follow', 'index, nofollow', 'noindex, follow', 'noindex, nofollow'],
    default: 'index, follow'
  }
}, {
  timestamps: true
});

// Create a single document for global SEO settings
SEOSchema.pre('save', async function(next) {
  // Ensure only one SEO document exists
  const count = await mongoose.model('SEO').countDocuments();
  if (count > 0 && this.isNew) {
    throw new Error('Only one SEO settings document can exist');
  }
  next();
});

export default mongoose.models.SEO || mongoose.model<ISEO>('SEO', SEOSchema);
