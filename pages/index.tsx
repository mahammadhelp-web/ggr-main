import React from 'react';
import Head from 'next/head';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Takim from '@/components/Takim';
import OldPablications from '@/components/OldPablications';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import StayConnected from '@/components/StayConnected';
import dbConnect from '@/lib/mongodb';
import { Position, Team, SiteSettings } from '@/models';
import SEOSettings from '@/models/SEOSettings';

type PositionDTO = {
  _id: string;
  name: string;
  order: number;
  description?: string;
};

type TeamMemberDTO = {
  _id: string;
  name: string;
  position: string;
  bio: string;
  image: string;
  email?: string;
  phone?: string;
  socialMedia?: {
    linkedin?: string;
    facebook?: string;
    twitter?: string;
    instagram?: string;
    website?: string;
  };
  order: number;
};

interface SEOProps {
  pageTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robots: string;
}

interface SiteProps {
  siteName?: string;
  siteDescription?: string;
  logo?: string;
  favicon?: string;
}

interface HomeProps {
  positions: PositionDTO[];
  teamMembers: TeamMemberDTO[];
  seo: SEOProps | null;
  site: SiteProps | null;
}

const Home: React.FC<HomeProps> = ({ positions, teamMembers, seo, site }) => (
  <>
    <Head>
      <title>{seo?.pageTitle || 'GGR - Genç Girişimsel Radyologlar'}</title>
      <meta name="description" content={seo?.metaDescription || 'GGR - Genç Girişimsel Radyologlar'} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      {seo?.keywords?.length && (
        <meta name="keywords" content={seo.keywords.join(', ')} />
      )}
      {seo?.robots && <meta name="robots" content={seo.robots} />}
      {seo?.canonicalUrl && <link rel="canonical" href={seo.canonicalUrl} />}
      <meta property="og:title" content={seo?.ogTitle || seo?.pageTitle || ''} />
      <meta property="og:description" content={seo?.ogDescription || seo?.metaDescription || ''} />
      {seo?.ogImage && <meta property="og:image" content={seo.ogImage} />}
      {seo?.canonicalUrl && <meta property="og:url" content={seo.canonicalUrl} />}
      <meta property="og:type" content="website" />
      <link rel="icon" href={site?.favicon || '/uploads/icon_white.svg'} />
    </Head>

    <main className="min-h-screen">
      <Header />
      <Hero />
      <About />
      <StayConnected />
      <Takim />
      <OldPablications />
      <Contact />
      <Footer />
    </main>
  </>
);

export default Home;

export async function getStaticProps() {
  let positionsDocs: any[] = [];
  let teamDocs: any[] = [];
  let seoDoc: any = null;
  let siteDoc: any = null;

  try {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
    await dbConnect();

    positionsDocs = await Position.find({ isActive: true, isVisible: true })
      .sort({ order: 1 })
      .select({ name: 1, order: 1, description: 1 })
      .lean();

    teamDocs = await Team.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .select({ name: 1, position: 1, bio: 1, image: 1, email: 1, phone: 1, socialMedia: 1, order: 1 })
      .lean();

    seoDoc = await SEOSettings.findOne({}).lean().catch(() => null);
    siteDoc = await SiteSettings.findOne({}).lean().catch(() => null);
  } catch {
    positionsDocs = [];
    teamDocs = [];
    seoDoc = null;
    siteDoc = null;
  }

  const positions: PositionDTO[] = positionsDocs.map((p: any) => ({
    _id: String(p._id),
    name: p.name,
    order: p.order,
    description: p.description || '',
  }));

  const teamMembers: TeamMemberDTO[] = teamDocs.map((m: any) => ({
    _id: String(m._id),
    name: m.name,
    position: String(m.position),
    bio: m.bio,
    image: m.image || '',
    email: m.email || '',
    phone: m.phone || '',
    socialMedia: m.socialMedia || {},
    order: m.order || 0,
  }));

  return {
    props: {
      positions,
      teamMembers,
      seo: seoDoc && !Array.isArray(seoDoc)
        ? {
            pageTitle: seoDoc.pageTitle || '',
            metaDescription: seoDoc.metaDescription || '',
            keywords: Array.isArray(seoDoc.keywords) ? seoDoc.keywords : [],
            ogTitle: seoDoc.ogTitle || '',
            ogDescription: seoDoc.ogDescription || '',
            ogImage: seoDoc.ogImage || '',
            canonicalUrl: seoDoc.canonicalUrl || '',
            robots: seoDoc.robots || 'index, follow',
          }
        : null,
      site: siteDoc && !Array.isArray(siteDoc)
        ? {
            siteName: siteDoc.siteName || '',
            siteDescription: siteDoc.siteDescription || '',
            logo: siteDoc.logo || '',
            favicon: siteDoc.favicon || '',
          }
        : null,
    },
    revalidate: 60,
  };
}
