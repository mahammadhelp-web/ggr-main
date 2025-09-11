import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import AdminLayout from '../../../components/admin/AdminLayout';
import ProtectedRoute from '../../../components/admin/ProtectedRoute';
import { 
  HiPlus, 
  HiPencil, 
  HiTrash, 
  HiUser,
  HiUsers,
  HiRefresh,
  HiExclamation,
  HiCheckCircle,
  HiXCircle,
  HiEye,
  HiEyeOff,
  HiShieldCheck,
  HiShieldExclamation
} from 'react-icons/hi';

interface User {
  _id: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt: string;
}

const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'user' as 'admin' | 'user'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(null), 6000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUsers(data.users);
        } else {
          showError(data.message || 'Kullanıcılar yüklenemedi');
        }
      } else {
        showError('Kullanıcılar yüklenemedi');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      showError('Sunucu hatası oluştu');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      showError('Email adresi gerekli');
      return false;
    }
    
    if (!formData.email.includes('@')) {
      showError('Geçerli bir email adresi girin');
      return false;
    }

    if (!editingUser && !formData.password.trim()) {
      showError('Şifre gerekli');
      return false;
    }

    if (formData.password.trim() && formData.password.length < 6) {
      showError('Şifre en az 6 karakter olmalı');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    
    try {
      const url = editingUser ? `/api/admin/users/${editingUser._id}` : '/api/admin/users';
      const method = editingUser ? 'PUT' : 'POST';
      
      let requestData: any = { ...formData };
      if (editingUser && !requestData.password.trim()) {
        const { password, ...dataWithoutPassword } = requestData;
        requestData = dataWithoutPassword;
      }
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();
      
      if (data.success) {
        showSuccess(editingUser ? 'Kullanıcı başarıyla güncellendi' : 'Kullanıcı başarıyla eklendi');
        setShowAddForm(false);
        setEditingUser(null);
        setFormData({ email: '', password: '', role: 'user' });
        setShowPassword(false);
        fetchUsers();
      } else {
        showError(data.message || 'Bir hata oluştu');
      }
    } catch (error) {
      console.error('Error saving user:', error);
      showError('Sunucu hatası oluştu');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (userId: string) => {
    const user = users.find(u => u._id === userId);
    if (!user) return;
    
    const confirmMessage = user.role === 'admin' 
      ? `"${user.email}" admin kullanıcısını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`
      : `"${user.email}" kullanıcısını silmek istediğinizden emin misiniz?`;
    
    if (!confirm(confirmMessage)) return;
    
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (data.success) {
        showSuccess('Kullanıcı başarıyla silindi');
        fetchUsers();
      } else {
        showError(data.message || 'Kullanıcı silinemedi');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      showError('Sunucu hatası oluştu');
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      password: '',
      role: user.role
    });
    setShowPassword(false);
    setShowAddForm(true);
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingUser(null);
    setFormData({ email: '', password: '', role: 'user' });
    setShowPassword(false);
    setError(null);
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({
      email: '',
      password: '',
      role: 'user'
    });
    setShowPassword(false);
    setError(null);
    setShowAddForm(true);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const getRoleBadgeColor = (role: string) => {
    return role === 'admin' 
      ? 'bg-purple-100 text-purple-800 border-purple-200' 
      : 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusBadgeColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-800 border-green-200' 
      : 'bg-red-100 text-red-800 border-red-200';
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <AdminLayout currentPage="/admin/users">
          <Head>
            <title>Admin - Kullanıcılar</title>
          </Head>
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
              <HiRefresh className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Kullanıcılar Yükleniyor</h3>
              <p className="text-gray-600">Lütfen bekleyin...</p>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="/admin/users">
      <Head>
        <title>Admin - Kullanıcılar</title>
        <link rel="icon" href="/uploads/icon_white.svg" />
      </Head>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-100 rounded-xl">
              <HiUsers className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Kullanıcı Yönetimi</h1>
              <p className="text-gray-600">Sistem kullanıcılarını yönetin ve kontrol edin</p>
            </div>
          </div>
          <button
            onClick={handleAddUser}
            disabled={showAddForm}
            className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <HiPlus className="w-5 h-5" />
            <span>Yeni Kullanıcı</span>
          </button>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="flex items-center space-x-3 p-4 bg-green-50 border border-green-200 rounded-xl">
            <HiCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <span className="text-green-800 font-medium">{successMessage}</span>
            <button
              onClick={() => setSuccessMessage(null)}
              className="ml-auto text-green-600 hover:text-green-800"
            >
              <HiXCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-xl">
            <HiExclamation className="w-5 h-5 text-red-600 flex-shrink-0" />
            <span className="text-red-800 font-medium">{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-600 hover:text-red-800"
            >
              <HiXCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingUser ? 'Kullanıcıyı Düzenle' : 'Yeni Kullanıcı Ekle'}
              </h2>
              <button
                onClick={handleCancel}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <HiXCircle className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Adresi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="kullanici@example.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Şifre {editingUser && <span className="text-gray-500">(değiştirmek için doldurun)</span>}
                    {!editingUser && <span className="text-red-500">*</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required={!editingUser}
                      placeholder="Şifre"
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <HiEyeOff className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kullanıcı Rolü
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'user' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                >
                  <option value="user">Kullanıcı</option>
                  <option value="admin">Yönetici</option>
                </select>
                {formData.role === 'admin' && (
                  <div className="mt-2 flex items-center space-x-2 text-sm text-amber-600">
                    <HiShieldCheck className="w-4 h-4" />
                    <span>Yönetici rolü tüm sistem erişimine sahiptir</span>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  {submitting ? (
                    <>
                      <HiRefresh className="w-5 h-5 animate-spin" />
                      <span>İşleniyor...</span>
                    </>
                  ) : (
                    <>
                      <HiCheckCircle className="w-5 h-5" />
                      <span>{editingUser ? 'Güncelle' : 'Ekle'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={submitting}
                  className="flex-1 sm:flex-none px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed transition-all duration-200"
                >
                  İptal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <HiUser className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Kullanıcı Listesi</h2>
                  <p className="text-gray-600">{users.length} kullanıcı bulundu</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={fetchUsers}
                  disabled={loading}
                  className="p-2 text-gray-400 hover:text-gray-600 disabled:text-gray-300 transition-colors"
                  title="Yenile"
                >
                  <HiRefresh className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kullanıcı
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rol
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Durum
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kayıt Tarihi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          user.role === 'admin' ? 'bg-purple-100' : 'bg-gray-100'
                        }`}>
                          {user.role === 'admin' ? (
                            <HiShieldCheck className="w-5 h-5 text-purple-600" />
                          ) : (
                            <HiUser className="w-5 h-5 text-gray-600" />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.email}</div>
                          <div className="text-sm text-gray-500">ID: {user._id.slice(-8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getRoleBadgeColor(user.role)}`}>
                        {user.role === 'admin' ? (
                          <>
                            <HiShieldCheck className="w-3 h-3 mr-1" />
                            Yönetici
                          </>
                        ) : (
                          <>
                            <HiUser className="w-3 h-3 mr-1" />
                            Kullanıcı
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadgeColor(user.isActive)}`}>
                        {user.isActive ? (
                          <>
                            <HiCheckCircle className="w-3 h-3 mr-1" />
                            Aktif
                          </>
                        ) : (
                          <>
                            <HiXCircle className="w-3 h-3 mr-1" />
                            Pasif
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString('tr-TR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="p-2 text-primary-600 hover:text-primary-900 hover:bg-primary-50 rounded-lg transition-all duration-200"
                          title="Düzenle"
                        >
                          <HiPencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(user._id)}
                          className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all duration-200"
                          title="Sil"
                        >
                          <HiTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {users.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <HiUser className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz kullanıcı yok</h3>
              <p className="text-gray-600 mb-6">İlk kullanıcıyı eklemek için yukarıdaki butonu kullanın</p>
              <button
                onClick={handleAddUser}
                className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                İlk Kullanıcıyı Ekle
              </button>
            </div>
          )}
        </div>
      </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default UsersPage;
