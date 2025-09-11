import type { NextApiRequest, NextApiResponse } from 'next';

const COOKIE_NAME = process.env.COOKIE_NAME || 'ADMIN_TOKEN';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const isProd = process.env.NODE_ENV === 'production';
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict; ${isProd ? 'Secure;' : ''}`);
  return res.status(200).json({ success: true });
}


