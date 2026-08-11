# GGR Website - Genç Girişimsel Radyologlar

Modern və responsive website GGR (Genç Girişimsel Radyologlar) üçün. Next.js, TypeScript və Tailwind CSS istifadə edilərək hazırlanmışdır.

## 🚀 Features

- **Modern UI/UX**: Tailwind CSS ilə hazırlanmış responsive dizayn
- **Admin Panel**: Tam funksional admin paneli (Dashboard, Analytics, Team Management)
- **Contact Form**: Email göndərmə funksionallığı
- **Site Settings**: Dinamik site parametrləri
- **SEO Optimization**: Tam SEO dəstəyi və meta tag idarəetməsi
- **Analytics**: Ziyarətçi statistikaları və dashboard
- **Team Management**: Komanda üzvlərinin idarə edilməsi
- **Blog System**: Blog yazılarının idarə edilməsi
- **Event Management**: Tədbirlərin idarə edilməsi (ICS import)
- **Newsletter System**: E-posta abonelik sistemi və avtomatik bildirimlər
- **Event Notifications**: Yeni tədbirlər üçün avtomatik e-posta bildirimləri
- **User Management**: Admin istifadəçilərinin idarə edilməsi
- **Form Management**: Müxtəlif formların idarə edilməsi

## 📧 Email Konfiqurasiyası

Contact formundan göndərilən mesajlar `iammahammadjafarli@gmail.com` ünvanına email ilə göndərilir.

### Gmail App Password Quraşdırması:

1. **Google Account Settings**-ə gedin
2. **Security** > **2-Step Verification** > **App passwords**
3. **"Mail"** üçün yeni app password yaradın
4. `.env.local` faylında istifadə edin:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Test Etmək:

```bash
node scripts/test-email.js
```

## 📬 Newsletter və Bildirim Sistemi

Sistem avtomatik olaraq yeni tədbirləri aşkar edir və abunəçilərə e-posta bildirimləri göndərir.

### Xüsusiyyətlər:

- **Avtomatik Tədbir Aşkarlama**: ICS kalendarından yeni tədbirləri avtomatik aşkar edir
- **Unikal Tədbir Yoxlanışı**: Eyni tədbir üçün təkrarlanan bildirimlərin qarşısını alır
- **Batch Email Göndərmə**: Performans üçün e-poçtları batch-lər halında göndərir
- **Retry Mexanizmi**: Uğursuz bildirimləri avtomatik yenidən cəhd edir
- **Abunəçi Tercihləri**: İstifadəçilər bildirim növlərini seçə bilər
- **Admin İdarəetməsi**: Tam admin paneli ilə bildirimləri idarə edin

### API Endpoints:

- `POST /api/newsletter/subscribe` - Yeni abonelik
- `POST /api/newsletter/unsubscribe` - Abonelik iptalı
- `GET /api/admin/newsletter` - Abunəçiləri idarə et
- `GET /api/admin/notifications` - Bildirimləri idarə et
- `POST /api/admin/notifications/retry` - Uğursuz bildirimləri yenidən cəhd et
- `GET /api/health/notifications` - Sistem sağlamlığı

### Test Etmək:

```bash
npm run test-notifications
```

### Migrasiya:

Mövcud abunəçilər üçün:

```bash
npm run migrate-newsletter
```

## 🛠️ Quraşdırma

### Tələb olunan paketlər:

```bash
npm install
```

### Environment Variables:

`.env.local` faylı yaradın:

```env
MONGODB_URI=your-mongodb-connection-string
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Database Quraşdırması:

```bash
# Site settings və SEO məlumatlarını daxil et
npm run init-seo

# Test məlumatları daxil et (əgər varsa)
npm run test-db

# Analytics məlumatları yaradın
npm run generate-analytics

# Default admin istifadəçiləri yaradın
npm run create-admins
```

### Development Server:

```bash
npm run dev
```

### Production Build:

```bash
npm run build
npm start
```

## 📁 Layihə Strukturu

```
├── components/          # React komponentləri
│   ├── admin/          # Admin panel komponentləri
│   └── ui/             # UI komponentləri
├── pages/              # Next.js səhifələri
│   ├── admin/          # Admin panel səhifələri
│   └── api/            # API endpoints
├── hooks/              # Custom React hooks
├── models/             # MongoDB modelləri
├── scripts/            # Utility scripts
├── contexts/           # React contexts
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── middleware/         # Next.js middleware
└── styles/             # CSS faylları
```

## 🔧 API Endpoints

### Public APIs:
- `POST /api/contact` - Contact form mesajlarını email ilə göndərir
- `GET /api/site-settings` - Site parametrlərini qaytarır
- `GET /api/events` - Tədbir məlumatlarını qaytarır
- `POST /api/forms` - Form məlumatlarını göndərir
- `POST /api/forms-click` - Form kliklərini qeyd edir

### Admin APIs:
- `PUT /api/admin/site-settings` - Site parametrlərini yeniləyir
- `GET /api/admin/dashboard-stats` - Dashboard statistikaları
- `GET /api/admin/analytics` - Analytics məlumatları
- `GET/POST/PUT/DELETE /api/admin/team` - Komanda idarəetməsi
- `GET/POST/PUT/DELETE /api/admin/blog` - Blog idarəetməsi
- `GET/POST/PUT/DELETE /api/admin/users` - İstifadəçi idarəetməsi
- `GET/POST/PUT/DELETE /api/admin/forms` - Form idarəetməsi
- `GET/POST/PUT/DELETE /api/admin/positions` - Vəzifə idarəetməsi
- `GET/PUT /api/admin/seo` - SEO idarəetməsi
- `GET/PUT /api/admin/seo-settings` - SEO parametrləri

### Auth APIs:
- `POST /api/auth/login` - Admin girişi
- `POST /api/auth/logout` - Admin çıxışı
- `GET /api/auth/me` - Cari istifadəçi məlumatları

## 🎨 Dizayn Sistemi

- **Colors**: Blue gradient scheme (#397FF3 to #102A7A)
- **Typography**: Modern və oxunaqlı fontlar
- **Components**: Reusable UI komponentləri
- **Responsive**: Bütün cihazlarda düzgün görünür

## 📱 Admin Panel

- **Dashboard**: Statistika və məlumatlar
- **Site Settings**: Site parametrlərini idarə et
- **Team Management**: Komanda üzvlərini idarə et
- **Analytics**: Ziyarətçi statistikaları və detallı analiz
- **SEO Settings**: SEO parametrlərini idarə et
- **Blog Management**: Blog yazılarını idarə et
- **User Management**: Admin istifadəçilərini idarə et
- **Form Management**: Form məlumatlarını idarə et
- **Position Management**: Vəzifə məlumatlarını idarə et
- **Newsletter Management**: E-posta abunəçilərini idarə et
- **Notification Management**: Tədbir bildirimlərini idarə et
- **Design System**: UI komponentlərinin nümayişi

## 🚀 Deployment

### Vercel (Tövsiyə edilir):

1. GitHub repository-ni Vercel-ə bağlayın
2. Environment variables təyin edin:
   - `MONGODB_URI`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL`
   - `EMAIL_USER`
   - `EMAIL_PASS`
3. Deploy edin

### Manual Deployment:

1. Environment variables təyin edin
2. MongoDB connection string daxil edin
3. Email konfiqurasiyasını quraşdırın
4. Build və deploy edin

```bash
npm run build
npm start
```

### Docker (Opsional):

```bash
# Dockerfile yaradın və istifadə edin
docker build -t ggr-website .
docker run -p 3000:3000 ggr-website
```

## 🛠️ Texnologiyalar

- **Frontend**: Next.js 13, React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes, MongoDB, Mongoose
- **Authentication**: JWT, bcryptjs
- **Email**: Nodemailer
- **Icons**: Lucide React, React Icons
- **Development**: ESLint, PostCSS, Autoprefixer

## 📋 Scripts

- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run start` - Production server
- `npm run lint` - Code linting
- `npm run init-seo` - SEO məlumatlarını daxil et
- `npm run test-notifications` - Notification sistemi test et
- `npm run migrate-newsletter` - Newsletter məlumatlarını migrasiya et
- `npm run test-db` - Database test
- `npm run generate-analytics` - Analytics məlumatları yarat
- `npm run test-analytics` - Analytics test
- `npm run create-admins` - Default admin istifadəçiləri yarat

## 📞 Support

Hər hansı sual və ya problem üçün:
- **Email**: iammahammadjafarli@gmail.com
- **Contact Form**: Website-dəki contact səhifəsi

## 📄 License

Bu layihə GGR (Genç Girişimsel Radyologlar) tərəfindən hazırlanmışdır.

---

© 2025 Genç Girişimsel Radyologlar. Bütün hüquqlar qorunur.
