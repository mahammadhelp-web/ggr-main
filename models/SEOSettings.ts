import mongoose, { Schema, Document } from 'mongoose';

export interface ISEOSettings extends Document {
  pageTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robots: string;
  createdAt: Date;
  updatedAt: Date;
}

const SEOSettingsSchema = new Schema<ISEOSettings>({
  pageTitle: {
    type: String,
    required: [true, 'Sayfa başlığı gerekli'],
    trim: true,
    maxlength: [60, 'Sayfa başlığı 60 karakterden fazla olamaz']
  },
  metaDescription: {
    type: String,
    required: [true, 'Meta açıklama gerekli'],
    trim: true,
    maxlength: [160, 'Meta açıklama 160 karakterden fazla olamaz']
  },
  keywords: [{
    type: String,
    trim: true
  }],
  ogTitle: {
    type: String,
    required: [true, 'OG başlık gerekli'],
    trim: true,
    maxlength: [100, 'OG başlık 100 karakterden fazla olamaz']
  },
  ogDescription: {
    type: String,
    required: [true, 'OG açıklama gerekli'],
    trim: true,
    maxlength: [200, 'OG açıklama 200 karakterden fazla olamaz']
  },
  ogImage: {
    type: String,
    trim: true
  },
  canonicalUrl: {
    type: String,
    required: [true, 'Canonical URL gerekli'],
    trim: true
  },
  robots: {
    type: String,
    default: 'index, follow',
    enum: {
      values: ['index, follow', 'noindex, follow', 'index, nofollow', 'noindex, nofollow'],
      message: 'Geçersiz robots direktifi'
    }
  }
}, {
  timestamps: true,
  collection: 'seoSettings'
});

// Ensure only one document exists
SEOSettingsSchema.index({}, { unique: true });

export default mongoose.models.SEOSettings || mongoose.model<ISEOSettings>('SEOSettings', SEOSettingsSchema);
