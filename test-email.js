// Simple email test without dotenv
const nodemailer = require('nodemailer');

async function testEmailSending() {
  console.log('Testing email configuration...');
  
  // Check environment variables
  console.log('EMAIL_USER:', process.env.EMAIL_USER ? 'Set' : 'Not set');
  console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? 'Set' : 'Not set');
  
  // Debug: Show actual values (first 3 characters)
  if (process.env.EMAIL_USER) {
    console.log('EMAIL_USER value:', process.env.EMAIL_USER.substring(0, 3) + '***');
  }
  if (process.env.EMAIL_PASS) {
    console.log('EMAIL_PASS value:', process.env.EMAIL_PASS.substring(0, 3) + '***');
  }
  
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error('❌ Email credentials not configured!');
    console.log('Please set EMAIL_USER and EMAIL_PASS in your environment variables.');
    console.log('You can set them temporarily with:');
    console.log('$env:EMAIL_USER="your-email@gmail.com"');
    console.log('$env:EMAIL_PASS="your-app-password"');
    return;
  }

  try {
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Test connection
    await transporter.verify();
    console.log('✅ Email transporter verified successfully');

    // Send test email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // Send to self for testing
      subject: 'Test Email from GGR Website',
      html: `
        <h1>Test Email</h1>
        <p>This is a test email from the GGR website notification system.</p>
        <p>If you receive this email, the email system is working correctly.</p>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Test email sent successfully:', info.messageId);
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    
    if (error.message.includes('Invalid login')) {
      console.log('💡 Tip: Make sure you are using an App Password, not your regular Gmail password.');
      console.log('   To create an App Password:');
      console.log('   1. Go to Google Account settings');
      console.log('   2. Security > 2-Step Verification > App passwords');
      console.log('   3. Generate a new app password for "Mail"');
    }
  }
}

testEmailSending().catch(console.error);
