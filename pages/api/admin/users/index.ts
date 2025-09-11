import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import User from '../../../../models/User';
import bcrypt from 'bcryptjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await dbConnect();

    if (req.method === 'GET') {
      // Get all users
      const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, users });
    }

    if (req.method === 'POST') {
      const { email, password, role } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email ve şifre gerekli' 
        });
      }

      if (password.length < 6) {
        return res.status(400).json({ 
          success: false, 
          message: 'Şifre en az 6 karakter olmalı' 
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          message: 'Bu email adresi zaten kullanılıyor' 
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create new user
      const newUser = new User({
        email,
        password: hashedPassword,
        role: role || 'user',
        isActive: true
      });

      await newUser.save();

      // Return user without password
      const { password: _, ...userWithoutPassword } = newUser.toObject();
      
      return res.status(201).json({ 
        success: true, 
        message: 'Kullanıcı başarıyla oluşturuldu',
        user: userWithoutPassword
      });
    }
  } catch (error) {
    console.error('Users API error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Sunucu hatası oluştu' 
    });
  }
}
