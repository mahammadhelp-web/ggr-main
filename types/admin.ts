// SEO Settings
export interface SEOSettings {
  _id?: string;
  pageTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  robots?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Site Settings
export interface SiteSettings {
  _id?: string;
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

// Team Member
export interface TeamMember {
  _id?: string;
  name: string;
  position: string;
  bio: string;
  image?: string;
  email?: string;
  phone?: string;
  socialMedia?: {
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Admin User
export interface AdminUser {
  _id?: string;
  username: string;
  email: string;
  password: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Analytics Data
export interface AnalyticsData {
  _id?: string;
  date: Date;
  pageViews: number;
  uniqueVisitors: number;
  bounceRate: number;
  avgSessionDuration: number;
  topPages: Array<{
    path: string;
    views: number;
  }>;
  topReferrers: Array<{
    source: string;
    visits: number;
  }>;
  createdAt: Date;
}

// Contact Form Submission
export interface ContactSubmission {
  _id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'pending' | 'read' | 'replied' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

// Blog Post
export interface BlogPost {
  _id?: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featuredImage?: string;
  author: string;
  tags: string[];
  category: string;
  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

// Event
export interface Event {
  _id?: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  isOnline: boolean;
  meetingLink?: string;
  maxParticipants?: number;
  currentParticipants: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Document
export interface Document {
  _id?: string;
  title: string;
  description: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
  category: string;
  tags: string[];
  isPublic: boolean;
  downloadCount: number;
  uploadedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Dashboard Statistics
export interface DashboardStats {
  totalUsers: number;
  teamMembers: number;
  publishedBlogs: number;
  totalContacts: number;
  unreadContacts: number;
  percentageChanges: {
    visitors: number;
    team: number;
    blogs: number;
    messages: number;
  };
  recentActivities: {
    team: Array<{
      name: string;
      position: string;
      createdAt: Date;
    }>;
    blogs: Array<{
      title: string;
      author: string;
      publishedAt: Date;
    }>;
    contacts: Array<{
      name: string;
      subject: string;
      createdAt: Date;
      isRead: boolean;
    }>;
  };
  visitorStats: Array<{
    _id: string;
    pageViews: number;
    uniqueVisitors: number;
  }>;
}
