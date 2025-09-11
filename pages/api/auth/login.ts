import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/mongodb';
import User from '../../../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { advancedRateLimit } from '../../../middleware/rateLimit';

const COOKIE_NAME = process.env.COOKIE_NAME || 'ADMIN_TOKEN';
const JWT_SECRET = process.env.JWT_SECRET as string;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  if (!JWT_SECRET) {
    return res.status(500).json({ success: false, message: 'JWT secret missing' });
  }

  const rate = advancedRateLimit(req, res, 'auth');
  if (!rate.success) {
    res.setHeader('Retry-After', rate.retryAfter || 60);
    return res.status(429).json({ success: false, message: rate.message });
  }

  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email ve şifre gerekli' });
  }

  try {
    await dbConnect();

    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Geçersiz kimlik bilgileri' });
    }

    const passwordOk = await bcrypt.compare(password, user.password);
    if (!passwordOk) {
      return res.status(401).json({ success: false, message: 'Geçersiz kimlik bilgileri' });
    }

    const token = jwt.sign(
      { sub: user._id.toString(), email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const isProd = process.env.NODE_ENV === 'production';
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; HttpOnly; Path=/; Max-Age=${7 * 24 * 60 * 60}; SameSite=Strict; ${isProd ? 'Secure;' : ''}`);

    return res.status(200).json({
      success: true,
      user: {
        _id: user._id.toString(),
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      }
    });
  } catch (error) {
    console.error('Login API error:', error);
    return res.status(500).json({ success: false, message: 'Sunucu hatası oluştu' });
  }
}


