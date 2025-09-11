import type { NextApiRequest, NextApiResponse } from 'next';
import jwt from 'jsonwebtoken';
import dbConnect from '../../../lib/mongodb';
import User from '../../../models/User';

const COOKIE_NAME = process.env.COOKIE_NAME || 'ADMIN_TOKEN';
const JWT_SECRET = process.env.JWT_SECRET as string;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  if (!JWT_SECRET) {
    return res.status(500).json({ success: false, message: 'JWT secret missing' });
  }

  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ success: false, message: 'Unauthenticated' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    await dbConnect();
    const user = await User.findById(payload.sub).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Unauthenticated' });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Unauthenticated' });
  }
}


