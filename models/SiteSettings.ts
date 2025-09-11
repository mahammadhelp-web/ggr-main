import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteSettings extends Document {
  siteName: string;
  siteDescription: string;
  logo?: string;
  favicon?: string;
  contactEmail: string;
  contactPhone?: string;
  address?: string;
  socialMedia: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };
  analytics: {
    googleAnalyticsId?: string;
    facebookPixelId?: string;
    googleTagManager?: string;
  };
  maintenance: {
    isMaintenanceMode: boolean;
    maintenanceMessage: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>({
  siteName: {
    type: String,
    required: [true, 'Site adı gerekli'],
    trim: true,
    maxlength: [100, 'Site adı 100 karakterden fazla olamaz']
  },
  siteDescription: {
    type: String,
    required: false,
    trim: true,
    maxlength: [500, 'Site açıklaması 500 karakterden fazla olamaz']
  },
  logo: {
    type: String,
    trim: true
  },
  favicon: {
    type: String,
    trim: true
  },
  contactEmail: {
    type: String,
    required: [true, 'Email adresi gerekli'],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Geçerli bir email adresi girin']
  },
  contactPhone: {
    type: String,
    trim: true
  },
  address: {
    type: String,
    trim: true,
    maxlength: [200, 'Adres 200 karakterden fazla olamaz']
  },
  socialMedia: {
    facebook: {
      type: String,
      trim: true
    },
    twitter: {
      type: String,
      trim: true
    },
    instagram: {
      type: String,
      trim: true
    },
    linkedin: {
      type: String,
      trim: true
    },
    youtube: {
      type: String,
      trim: true
    }
  },
  analytics: {
    googleAnalyticsId: {
      type: String,
      trim: true
    },
    facebookPixelId: {
      type: String,
      trim: true
    },
    googleTagManager: {
      type: String,
      trim: true
    }
  },
  maintenance: {
    isMaintenanceMode: {
      type: Boolean,
      default: false
    },
    maintenanceMessage: {
      type: String,
      default: 'Site bakımda. Lütfen bekleyin.',
      trim: true,
      maxlength: [500, 'Bakım mesajı 500 karakterden fazla olamaz']
    }
  }
}, {
  timestamps: true,
  collection: 'siteSettings'
});

// Ensure only one document exists
SiteSettingsSchema.index({}, { unique: true });

export default mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
