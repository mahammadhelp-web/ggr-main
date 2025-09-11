import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../../lib/mongodb';
import User from '../../../../models/User';
import bcrypt from 'bcryptjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PUT' && req.method !== 'DELETE') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ 
      success: false, 
      message: 'Kullanıcı ID gerekli' 
    });
  }

  try {
    await dbConnect();

    if (req.method === 'PUT') {
      const { email, password, role } = req.body;

      // Find user
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          message: 'Kullanıcı bulunamadı' 
        });
      }

      // Update fields
      if (email && email !== user.email) {
        // Check if new email already exists
        const existingUser = await User.findOne({ email, _id: { $ne: id } });
        if (existingUser) {
          return res.status(400).json({ 
            success: false, 
            message: 'Bu email adresi zaten kullanılıyor' 
          });
        }
        user.email = email;
      }

      if (password && password.trim() !== '') {
        if (password.length < 6) {
          return res.status(400).json({ 
            success: false, 
            message: 'Şifre en az 6 karakter olmalı' 
          });
        }
        user.password = await bcrypt.hash(password, 12);
      }

      if (role) {
        user.role = role;
      }

      await user.save();

      // Return user without password
      const { password: _, ...userWithoutPassword } = user.toObject();
      
      return res.status(200).json({ 
        success: true, 
        message: 'Kullanıcı başarıyla güncellendi',
        user: userWithoutPassword
      });
    }

    if (req.method === 'DELETE') {
      // Find user
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          message: 'Kullanıcı bulunamadı' 
        });
      }

      // Prevent deleting the last admin
      if (user.role === 'admin') {
        const adminCount = await User.countDocuments({ role: 'admin' });
        if (adminCount <= 1) {
          return res.status(400).json({ 
            success: false, 
            message: 'Son admin hesabını silemezsiniz' 
          });
        }
      }

      await User.findByIdAndDelete(id);

      return res.status(200).json({ 
        success: true, 
        message: 'Kullanıcı başarıyla silindi' 
      });
    }
  } catch (error) {
    console.error('User API error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Sunucu hatası oluştu' 
    });
  }
}
