import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/mongodb';
import Newsletter from '../../../models/Newsletter';
import { EmailTemplate } from '../../../utils/emailTemplate';
import * as nodemailer from 'nodemailer';
import { advancedRateLimit } from '../../../middleware/rateLimit';

async function sendWelcomeEmail(email: string, firstName: string, lastName: string): Promise<void> {
  try {
    console.log('🔧 Creating email transporter...');
    console.log('EMAIL_USER:', process.env.EMAIL_USER ? 'Set' : 'Not set');
    console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? 'Set' : 'Not set');
    
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    console.log('🔧 Verifying transporter...');
    await transporter.verify();
    console.log('✅ Transporter verified successfully');

    const subscriberName = `${firstName} ${lastName}`;
    const unsubscribeUrl = `${process.env.NEXTAUTH_URL || 'https://ggr.org.tr'}/unsubscribe?email=${encodeURIComponent(email)}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: '🎉 GGR Newsletter\'a Hoş Geldiniz!',
      html: EmailTemplate.generateWelcomeEmail({
        subscriberName,
        title: 'GGR Newsletter\'a Hoş Geldiniz!',
        content: `Merhaba ${subscriberName},

GGR (Genç Girişimsel Radyologlar) newsletter'ımıza abone olduğunuz için teşekkür ederiz! 

Artık:
• Yeni etkinliklerden ilk siz haberdar olacaksınız
• Haftalık özetlerimizi alacaksınız  
• Önemli duyurularımızı kaçırmayacaksınız

Bizimle birlikte büyüyen radyoloji topluluğumuzun bir parçası olduğunuz için mutluyuz.

En iyi dileklerimizle,
GGR Ekibi`,
        buttonText: 'Web Sitemizi Ziyaret Edin',
        buttonUrl: process.env.NEXTAUTH_URL || 'https://ggr.org.tr',
        footerText: 'Bu e-posta GGR (Genç Girişimsel Radyologlar) tarafından gönderilmiştir.',
        unsubscribeUrl
      })
    };

    console.log('📤 Sending email to:', email);
    await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to: ${email}`);
  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
    // Don't throw error to not break subscription process
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ 
      success: false, 
      message: `Method ${req.method} not allowed` 
    });
  }

  // Rate limiting
  const rateLimitResult = advancedRateLimit(req, res, 'newsletter');
  if (!rateLimitResult.success) {
    return res.status(429).json({
      success: false,
      message: rateLimitResult.message,
      retryAfter: rateLimitResult.retryAfter
    });
  }

  try {
    await dbConnect();
    
    const { firstName, lastName, email, phone, hospitalName, preferences } = req.body;
    const ipAddress = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    // Validation
    if (!firstName || !lastName || !email || !phone || !hospitalName) {
      return res.status(400).json({
        success: false,
        message: 'Ad, soyad, e-posta, telefon numarası ve hastane adı gerekli'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Geçerli e-posta adresi girin'
      });
    }

    // Phone validation (required)
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Geçerli telefon numarası girin'
      });
    }

    // Check if already subscribed
    const existingSubscription = await Newsletter.findOne({ email: email.toLowerCase() });
    
    if (existingSubscription) {
      if (existingSubscription.status === 'active') {
        return res.status(400).json({
          success: false,
          message: 'Bu e-posta adresi zaten abone'
        });
      } else {
        // Reactivate subscription
        existingSubscription.firstName = firstName;
        existingSubscription.lastName = lastName;
        existingSubscription.phone = phone;
        existingSubscription.hospitalName = hospitalName;
        existingSubscription.status = 'active';
        existingSubscription.subscribedAt = new Date();
        existingSubscription.unsubscribedAt = undefined;
        if (preferences) {
          existingSubscription.preferences = { ...existingSubscription.preferences, ...preferences };
        }
        await existingSubscription.save();
        
        return res.status(200).json({
          success: true,
          message: 'Aboneliğiniz yeniden aktifleştirildi'
        });
      }
    }

    // Create new subscription
    const newSubscription = new Newsletter({
      firstName,
      lastName,
      email: email.toLowerCase(),
      phone,
      hospitalName,
      status: 'active',
      source: 'website',
      ipAddress,
      userAgent,
      preferences: {
        eventNotifications: true,
        weeklyDigest: true,
        announcements: true,
        ...preferences
      }
    });

            await newSubscription.save();

            // Send welcome email asynchronously
            console.log('📧 Attempting to send welcome email to:', email);
            setImmediate(() => {
              sendWelcomeEmail(email.toLowerCase(), firstName, lastName)
                .then(() => {
                  console.log('✅ Welcome email sent successfully to:', email);
                })
                .catch((error) => {
                  console.error('❌ Welcome email failed for:', email, error);
                });
            });

            res.status(201).json({
              success: true,
              message: 'Başarıyla abone oldunuz! Güncellemeler için e-posta adresinizi kontrol edin.'
            });

  } catch (error) {
    console.error('Newsletter subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Abonelik işlemi sırasında bir hata oluştu. Lütfen tekrar deneyin.'
    });
  }
}
