export interface EmailTemplateData {
  subscriberName: string;
  title: string;
  content: string;
  buttonText?: string;
  buttonUrl?: string;
  footerText?: string;
  unsubscribeUrl?: string;
}

export class EmailTemplate {
  static generateWelcomeEmail(data: EmailTemplateData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Hoş Geldiniz</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #387DEE 0%, #193C94 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Hoş Geldiniz!</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Merhaba ${data.subscriberName},</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px;">
          <h2 style="color: #193C94; margin-top: 0; font-size: 24px;">${data.title}</h2>
          
          <div style="margin: 20px 0;">
            <div style="background: white; padding: 20px; border-radius: 5px; border-left: 4px solid #387DEE;">
              <p style="margin-bottom: 0; white-space: pre-wrap; font-size: 16px; line-height: 1.6;">${data.content}</p>
            </div>
          </div>
        </div>
        
        ${data.buttonText && data.buttonUrl ? `
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.buttonUrl}" 
             style="background: #387DEE; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
            ${data.buttonText}
          </a>
        </div>
        ` : ''}
        
        <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; text-align: center; color: #64748b; font-size: 14px;">
          <p>${data.footerText || 'Bu e-posta GGR (Genç Girişimsel Radyologlar) tarafından gönderilmiştir.'}</p>
          ${data.unsubscribeUrl ? `
          <p>
            <a href="${data.unsubscribeUrl}" 
               style="color: #64748b; text-decoration: underline;">Abonelikten çık</a>
          </p>
          ` : ''}
        </div>
      </body>
      </html>
    `;
  }

  static generateEventNotificationEmail(data: EmailTemplateData & {
    eventDate: string;
    location?: string;
    meetLink?: string;
    description?: string;
  }): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Yeni Etkinlik Bildirimi</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #387DEE 0%, #193C94 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Yeni Etkinlik!</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Merhaba ${data.subscriberName},</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px;">
          <h2 style="color: #193C94; margin-top: 0; font-size: 24px;">${data.title}</h2>
          
          <div style="margin: 20px 0;">
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
              <span style="background: #387DEE; color: white; padding: 8px 12px; border-radius: 5px; margin-right: 15px; font-weight: bold;">📅</span>
              <span style="font-size: 16px; font-weight: 500;">${data.eventDate}</span>
            </div>
            
            ${data.location ? `
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
              <span style="background: #387DEE; color: white; padding: 8px 12px; border-radius: 5px; margin-right: 15px; font-weight: bold;">📍</span>
              <span style="font-size: 16px;">${data.location}</span>
            </div>
            ` : ''}
            
            ${data.meetLink ? `
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
              <span style="background: #387DEE; color: white; padding: 8px 12px; border-radius: 5px; margin-right: 15px; font-weight: bold;">🔗</span>
              <a href="${data.meetLink}" style="color: #387DEE; text-decoration: none; font-size: 16px;">Google Meet'e Katıl</a>
            </div>
            ` : ''}
          </div>
          
          ${data.description ? `
          <div style="background: white; padding: 20px; border-radius: 5px; border-left: 4px solid #387DEE;">
            <h3 style="margin-top: 0; color: #193C94;">Etkinlik Detayları</h3>
            <p style="margin-bottom: 0; white-space: pre-wrap;">${data.description}</p>
          </div>
          ` : ''}
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.buttonUrl || (process.env.NEXTAUTH_URL || 'https://ggr.org.tr')}" 
             style="background: #387DEE; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
            ${data.buttonText || 'Web Sitemizi Ziyaret Edin'}
          </a>
        </div>
        
        <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; text-align: center; color: #64748b; font-size: 14px;">
          <p>Bu e-posta GGR (Genç Girişimsel Radyologlar) tarafından gönderilmiştir.</p>
          ${data.unsubscribeUrl ? `
          <p>
            <a href="${data.unsubscribeUrl}" 
               style="color: #64748b; text-decoration: underline;">Abonelikten çık</a>
          </p>
          ` : ''}
        </div>
      </body>
      </html>
    `;
  }
}
