import { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';
import { advancedRateLimit } from '@/middleware/rateLimit';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ 
      success: false, 
      message: `Method ${req.method} not allowed` 
    });
  }

  // Rate limiting check
  const rateLimitResult = advancedRateLimit(req, res, 'contact');
  if (!rateLimitResult.success) {
    return res.status(429).json({
      success: false,
      message: rateLimitResult.message,
      retryAfter: rateLimitResult.retryAfter,
      error: 'RATE_LIMIT_EXCEEDED'
    });
  }

  try {
    const { firstName, lastName, email, phone, subject, message } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Tüm zorunlu alanlar doldurulmalıdır'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Geçerli e-posta adresi girin'
      });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER, // Gmail address
        pass: process.env.EMAIL_PASS  // Gmail app password
      }
    });

    // Email content
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: 'iammahammadjafarli@gmail.com',
      subject: `[GGR İletişim Formu] ${subject === 'general' ? 'Genel Soru' : 'Kaynak İsteği'}`,
      html: `<!doctype html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>GGR İletişim Formu</title>
  <meta http-equiv="x-ua-compatible" content="ie=edge" />
</head>
<body style="margin:0;padding:24px;background:#f6f8fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,'Apple Color Emoji','Segoe UI Emoji';color:#0f172a;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;">
    <div style="padding:20px 24px;border-bottom:1px solid #e5e7eb;">
      <h1 style="margin:0;font-size:18px;font-weight:600;letter-spacing:.2px;">İletişim Formu</h1>
      <p style="margin:4px 0 0 0;font-size:12px;color:#64748b;">${new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
    </div>
    <div style="padding:24px;">
      <div style="margin-bottom:16px;">
        <div style="font-size:12px;color:#64748b;margin:0;">Ad Soyad</div>
        <div style="font-size:14px;color:#0f172a;margin-top:4px;">${firstName} ${lastName}</div>
      </div>
      <div style="margin-bottom:16px;">
        <div style="font-size:12px;color:#64748b;margin:0;">E‑posta</div>
        <div style="font-size:14px;margin-top:4px;"><a href="mailto:${email}" style="color:#0f172a;text-decoration:none;">${email}</a></div>
      </div>
      ${phone ? `
      <div style="margin-bottom:16px;">
        <div style="font-size:12px;color:#64748b;margin:0;">Telefon</div>
        <div style="font-size:14px;margin-top:4px;"><a href="tel:${phone}" style="color:#0f172a;text-decoration:none;">${phone}</a></div>
      </div>
      ` : ''}
      <div style="margin-bottom:16px;">
        <div style="font-size:12px;color:#64748b;margin:0;">Konu</div>
        <div style="font-size:14px;color:#0f172a;margin-top:4px;">${subject === 'general' ? 'Genel Soru' : 'Kaynak İsteği'}</div>
      </div>
      <div style="margin-top:24px;">
        <div style="font-size:12px;color:#64748b;margin:0 0 8px 0;">Mesaj</div>
        <div style="white-space:pre-wrap;line-height:1.6;font-size:14px;color:#0f172a;">${message}</div>
      </div>
    </div>
    <div style="padding:16px 24px;border-top:1px solid #e5e7eb;color:#64748b;font-size:12px;">
      Bu e‑posta GGR web sitesi iletişim formundan otomatik olarak gönderilmiştir.
    </div>
  </div>
</body>
</html>`
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Save to database (optional - you can uncomment if you want to save contacts)
    // await saveContactToDatabase({ firstName, lastName, email, phone, subject, message });

    res.status(200).json({ 
      success: true, 
      message: 'Mesajınız başarıyla gönderildi! En kısa sürede size dönüş yapacağız.' 
    });

  } catch (error) {
    console.error('İletişim e-postası gönderilirken hata:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Mesaj gönderilirken bir hata oluştu. Lütfen biraz sonra tekrar deneyin.' 
    });
  }
}
