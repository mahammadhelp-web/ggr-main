import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import AdminLayout from '../../components/admin/AdminLayout';
import ProtectedRoute from '../../components/admin/ProtectedRoute';
import { 
  HiPlus, 
  HiPencil, 
  HiTrash, 
  HiEye, 
  HiEyeOff,
  HiUser,
  HiUsers,
  HiSortAscending,
  HiRefresh,
  HiExclamation,
  HiCheckCircle,
  HiXCircle,
  HiSearch
} from 'react-icons/hi';

// Simple interfaces
interface TeamMember {
  _id: string;
  name: string;
  position: string;
  bio: string;
  image: string;
  email?: string;
  phone?: string;
  order: number;
  isActive: boolean;
}

interface Position {
  _id: string;
  name: string;
  order: number;
  description?: string;
  isActive: boolean;
  isVisible: boolean;
}

const Team: React.FC = () => {
  // State management
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Modal states
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showPositionModal, setShowPositionModal] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  
  // Form states
  const [memberForm, setMemberForm] = useState({
    name: '',
    position: '',
    bio: '',
    image: '',
    email: '',
    phone: '',
    linkedin: '',
    facebook: '',
    twitter: '',
    instagram: '',
    order: 1,
    isActive: true
  });
  
  const [positionForm, setPositionForm] = useState({
    name: '',
    order: 1,
    description: '',
    isActive: true,
    isVisible: true
  });

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch positions first
      const positionsResponse = await fetch('/api/admin/positions');
      if (positionsResponse.ok) {
        const positionsData = await positionsResponse.json();
        setPositions(positionsData);
      }
      
      // Fetch team members
      const teamResponse = await fetch('/api/admin/team');
      if (teamResponse.ok) {
        const teamData = await teamResponse.json();
        setTeamMembers(teamData);
      }
    } catch (err) {
      setError('Veriler yüklenemedi');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Position management
  const handleAddPosition = () => {
    setEditingPosition(null);
    setPositionForm({
      name: '',
      order: positions.length + 1,
      description: '',
      isActive: true,
      isVisible: true
    });
    setShowPositionModal(true);
  };

  const handleEditPosition = (position: Position) => {
    setEditingPosition(position);
    setPositionForm({
      name: position.name,
      order: position.order,
      description: position.description || '',
      isActive: position.isActive,
      isVisible: position.isVisible
    });
    setShowPositionModal(true);
  };

  const handlePositionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingPosition 
        ? `/api/admin/positions/${editingPosition._id}`
        : '/api/admin/positions';
      
      const method = editingPosition ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(positionForm)
      });
      
      if (response.ok) {
        showSuccess(editingPosition ? 'Sıra güncellendi' : 'Yeni sıra eklendi');
        setShowPositionModal(false);
        fetchData(); // Refresh data
      }
    } catch (err) {
              setError('Sıra eklenemedi');
    }
  };

  const handleDeletePosition = async (id: string) => {
    const position = positions.find(pos => pos._id === id);
    if (!position) return;
    
    // Check if position has team members
    const hasMembers = teamMembers.some(member => member.position === id);
    
    if (hasMembers) {
      const action = confirm(
        `"${position.name}" sırasında ${teamMembers.filter(m => m.position === id).length} üzv var.\n\n` +
        'Bu sırayı silmek istediğinizde üyeler sırasız kalacak ve landing page\'de görünmeyecekler.\n\n' +
        'Sırayı silmek yerine adını değiştirmek ister misiniz?\n\n' +
        'Evet: Adını değiştir\n' +
        'Hayır: Sırayı sil'
      );
      
      if (action) {
        // Edit position instead of deleting
        handleEditPosition(position);
        return;
      }
    }
    
    if (confirm(`"${position.name}" sırasını silmek istediğinize emin misiniz?`)) {
      try {
        const response = await fetch(`/api/admin/positions/${id}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          showSuccess('Sıra silindi');
          fetchData(); // Refresh data
        }
      } catch (err) {
        setError('Sıra silinmedi');
      }
    }
  };

  // Team member management
  const handleAddMember = () => {
    setEditingMember(null);
    setMemberForm({
      name: '',
      position: '',
      bio: '',
      image: '',
      email: '',
      phone: '',
      linkedin: '',
      facebook: '',
      twitter: '',
      instagram: '',
      order: teamMembers.length + 1,
      isActive: true
    });
    setShowMemberModal(true);
  };

  const handleEditMember = (member: TeamMember) => {
    setEditingMember(member);
    setMemberForm({
      name: member.name,
      position: member.position,
      bio: member.bio,
      image: member.image,
      email: member.email || '',
      phone: member.phone || '',
      linkedin: (member as any).socialMedia?.linkedin || '',
      facebook: (member as any).socialMedia?.facebook || '',
      twitter: (member as any).socialMedia?.twitter || '',
      instagram: (member as any).socialMedia?.instagram || '',
      order: member.order,
      isActive: member.isActive
    });
    setShowMemberModal(true);
  };

  const handleMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingMember 
        ? `/api/admin/team/${editingMember._id}`
        : '/api/admin/team';
      
      const method = editingMember ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: memberForm.name,
          position: memberForm.position,
          bio: memberForm.bio,
          image: memberForm.image,
          email: memberForm.email,
          phone: memberForm.phone,
          order: memberForm.order,
          isActive: memberForm.isActive,
          // send social media as flat fields for update, and nested for create
          linkedin: memberForm.linkedin || undefined,
          facebook: memberForm.facebook || undefined,
          twitter: memberForm.twitter || undefined,
          instagram: memberForm.instagram || undefined,
          socialMedia: {
            linkedin: memberForm.linkedin || undefined,
            facebook: memberForm.facebook || undefined,
            twitter: memberForm.twitter || undefined,
            instagram: memberForm.instagram || undefined,
          }
        })
      });
      
      if (response.ok) {
        showSuccess(editingMember ? 'Üye güncellendi' : 'Yeni üye eklendi');
        setShowMemberModal(false);
        fetchData(); // Refresh data
      }
    } catch (err) {
              setError('Üye eklenemedi');
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (confirm('Bu üzvü silmək istədiyinizə əminsiniz?')) {
      try {
        const response = await fetch(`/api/admin/team/${id}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          showSuccess('Üye silindi');
          fetchData(); // Refresh data
        }
      } catch (err) {
        setError('Üye silinmedi');
      }
    }
  };

  const toggleMemberStatus = async (id: string) => {
    try {
      const member = teamMembers.find(m => m._id === id);
      if (!member) return;
      
      const response = await fetch(`/api/admin/team/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...member, isActive: !member.isActive })
      });
      
      if (response.ok) {
        showSuccess(`Üye ${!member.isActive ? 'aktif edildi' : 'deaktif edildi'}`);
        fetchData(); // Refresh data
      }
    } catch (err) {
              setError('Durum değiştirilemedi');
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <AdminLayout currentPage="/admin/team">
          <Head>
            <title>Admin - Takım</title>
          </Head>
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
              <HiRefresh className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Takım Verileri Yükleniyor</h3>
              <p className="text-gray-600">Lütfen bekleyin...</p>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="/admin/team">
        <Head>
          <title>Admin - Takım</title>
          <link rel="icon" href="/uploads/icon_white.svg" />
        </Head>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Takım Yönetimi</h1>
              <p className="text-gray-600 mt-2">Takım üyelerini ve sıralarını yönetin</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={fetchData}
                className="px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200 flex items-center space-x-2"
              >
                <HiRefresh className="w-5 h-5" />
                <span>Yenile</span>
              </button>
              <button
                onClick={handleAddPosition}
                className="px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 flex items-center space-x-2"
              >
                <HiSortAscending className="w-5 h-5" />
                <span>Yeni Sıra</span>
              </button>
              <button
                onClick={handleAddMember}
                className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors duration-200 flex items-center space-x-2"
              >
                <HiPlus className="w-5 h-5" />
                <span>Yeni Üye</span>
              </button>
            </div>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center space-x-3">
              <HiCheckCircle className="w-5 h-5 text-green-600" />
              <div>
              <p className="text-green-800 font-medium">Başarılı!</p>
                <p className="text-green-600 text-sm">{successMessage}</p>
              </div>
              <button
                onClick={() => setSuccessMessage(null)}
                className="ml-auto text-green-600 hover:text-green-800"
              >
                <HiXCircle className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
              <HiExclamation className="w-5 h-5 text-red-600" />
              <div>
              <p className="text-red-800 font-medium">Hata!</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
              <button
              onClick={() => setError(null)}
                className="ml-auto text-red-600 hover:text-red-800"
              >
                <HiXCircle className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Positions Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <HiSortAscending className="w-6 h-6 text-green-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Sıralar</h2>
                  <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                    {positions.length} sıra
                  </span>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sıra
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Açıklama
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {positions.map((position, idx) => (
                    <tr key={position._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{position.order}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{position.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500 max-w-xs truncate">
                           {position.description || 'Açıklama yok'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                                                 <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            position.isActive 
                             ? 'bg-green-100 text-green-800' 
                             : 'bg-gray-100 text-gray-800'
                         }`}>
                           {position.isActive ? 'Aktif' : 'Deaktif'}
                         </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditPosition(position)}
                            className="text-primary-600 hover:text-primary-900 transition-colors duration-200"
                            title="Düzənlə"
                          >
                            <HiPencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={async () => {
                              if (idx === 0) return;
                              const prev = positions[idx - 1];
                              const curr = position;
                              // swap orders
                              await fetch(`/api/admin/positions/${prev._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order: curr.order, name: prev.name, description: prev.description, isActive: prev.isActive, isVisible: prev.isVisible }) });
                              await fetch(`/api/admin/positions/${curr._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order: prev.order, name: curr.name, description: curr.description, isActive: curr.isActive, isVisible: curr.isVisible }) });
                              fetchData();
                            }}
                            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                            title="Yukarı al"
                          >
                            ▲
                          </button>
                          <button
                            onClick={async () => {
                              if (idx === positions.length - 1) return;
                              const next = positions[idx + 1];
                              const curr = position;
                              await fetch(`/api/admin/positions/${next._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order: curr.order, name: next.name, description: next.description, isActive: next.isActive, isVisible: next.isVisible }) });
                              await fetch(`/api/admin/positions/${curr._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order: next.order, name: curr.name, description: curr.description, isActive: curr.isActive, isVisible: curr.isVisible }) });
                              fetchData();
                            }}
                            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                            title="Aşağı al"
                          >
                            ▼
                          </button>
                          <button
                            onClick={() => handleDeletePosition(position._id)}
                            className="text-red-600 hover:text-red-900 transition-colors duration-200"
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

            {/* Empty Positions State */}
            {positions.length === 0 && (
              <div className="text-center py-12">
                <HiSortAscending className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz sıra yok</h3>
          <p className="text-gray-600 mb-6">İlk sırayı eklemek için yukarıdaki düğmeyi kullanın</p>
                <button
                  onClick={handleAddPosition}
                  className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200"
                >
            İlk Sırayı Ekle
                </button>
              </div>
            )}
          </div>

          {/* Team Members Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <HiUsers className="w-6 h-6 text-primary-600" />
                                 <h2 className="text-xl font-semibold text-gray-900">Takım Üyeleri</h2>
                <span className="px-3 py-1 bg-primary-100 text-primary-800 text-sm font-medium rounded-full">
                   {teamMembers.length} üye
                </span>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Avatar
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sıra
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Biyografi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {teamMembers.map((member) => (
                    <tr key={member._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                      {member.image ? (
                        <img 
                          src={member.image} 
                          alt={member.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                            const nextElement = target.nextElementSibling as HTMLElement;
                            if (nextElement) {
                                  nextElement.style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}
                          <HiUser className={`w-6 h-6 text-gray-400 ${member.image ? 'hidden' : ''}`} />
                      </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{member.name}</div>
                                                 <div className="text-sm text-gray-500">
                           {positions.find(pos => pos._id === member.position)?.name || 'Sıra yok'}
                      </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{member.order}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500 max-w-xs truncate">
                          {member.bio}
                      </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                          <button
                          onClick={() => toggleMemberStatus(member._id)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ${
                              member.isActive 
                              ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                                                     {member.isActive ? 'Aktif' : 'Deaktif'}
                          </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditMember(member)}
                            className="text-primary-600 hover:text-primary-900 transition-colors duration-200"
                            title="Düzənlə"
                          >
                            <HiPencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteMember(member._id)}
                            className="text-red-600 hover:text-red-900 transition-colors duration-200"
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

            {/* Empty Team Members State */}
            {teamMembers.length === 0 && (
                <div className="text-center py-12">
                  <HiUser className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz takım üyesi yok</h3>
                <p className="text-gray-600 mb-6">İlk takım üyesini eklemek için yukarıdaki düğmeyi kullanın</p>
                  <button
                    onClick={handleAddMember}
                    className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors duration-200"
                  >
                  İlk Üyeyi Ekle
                  </button>
                </div>
              )}
            </div>
          </div>

        {/* Position Modal */}
        {showPositionModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  {editingPosition ? 'Sırayı Düzenle' : 'Yeni Sıra Ekle'}
                  </h2>

                  <form onSubmit={handlePositionSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sıra Adı *
                      </label>
                      <input
                        type="text"
                      value={positionForm.name}
                      onChange={(e) => setPositionForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                        required
                      placeholder="Örneğin: Baş Hekim"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sıra Numarası
                      </label>
                      <input
                        type="number"
                      value={positionForm.order}
                      onChange={(e) => setPositionForm(prev => ({ ...prev, order: parseInt(e.target.value) }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                        min="1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                      Açıklama
                      </label>
                      <textarea
                      value={positionForm.description}
                      onChange={(e) => setPositionForm(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                      placeholder="Sıra hakkında kısa açıklama..."
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id="positionIsActive"
                        checked={positionForm.isActive}
                        onChange={(e) => setPositionForm(prev => ({ ...prev, isActive: e.target.checked }))}
                          className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <label htmlFor="positionIsActive" className="text-sm font-medium text-gray-700">
                        Aktiv
                        </label>
                      </div>

                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id="positionIsVisible"
                        checked={positionForm.isVisible}
                        onChange={(e) => setPositionForm(prev => ({ ...prev, isVisible: e.target.checked }))}
                          className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <label htmlFor="positionIsVisible" className="text-sm font-medium text-gray-700">
                        Görünür
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-6">
                      <button
                        type="button"
                      onClick={() => setShowPositionModal(false)}
                      className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                      >
                      İptal Et
                      </button>
                      <button
                        type="submit"
                      className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200"
                      >
                      {editingPosition ? 'Kaydet' : 'Ekle'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

        {/* Team Member Modal */}
        {showMemberModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  {editingMember ? 'Takım Üyesini Düzenle' : 'Yeni Takım Üyesi Ekle'}
                  </h2>

                <form onSubmit={handleMemberSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                         Ad ve Soyad *
                        </label>
                        <input
                          type="text"
                         value={memberForm.name}
                         onChange={(e) => setMemberForm(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          required
                         placeholder="Örneğin: Dr. Ahmet Memmedov"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                         Pozisyon *
                        </label>
                        <select
                         value={memberForm.position}
                         onChange={(e) => setMemberForm(prev => ({ ...prev, position: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          required
                        >
                         <option value="">Pozisyon seçin</option>
                          {positions
                            .filter(pos => pos.isActive)
                            .map(position => (
                             <option key={position._id} value={position._id}>
                                {position.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                       Biyografi *
                      </label>
                      <textarea
                       value={memberForm.bio}
                       onChange={(e) => setMemberForm(prev => ({ ...prev, bio: e.target.value }))}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                        required
                       placeholder="Takım üyesi hakkında kısa bilgi..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                         Avatar URL
                        </label>
                        <input
                          type="url"
                         value={memberForm.image}
                         onChange={(e) => setMemberForm(prev => ({ ...prev, image: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                         placeholder="https://example.com/avatar.jpg"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                         Sıra Numarası
                        </label>
                        <input
                          type="number"
                         value={memberForm.order}
                         onChange={(e) => setMemberForm(prev => ({ ...prev, order: parseInt(e.target.value) }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          min="1"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email
                        </label>
                        <input
                          type="email"
                        value={memberForm.email}
                        onChange={(e) => setMemberForm(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          placeholder="email@example.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Telefon
                        </label>
                        <input
                          type="tel"
                        value={memberForm.phone}
                        onChange={(e) => setMemberForm(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          placeholder="+994 50 123 45 67"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn</label>
                        <input
                          type="url"
                          value={memberForm.linkedin}
                          onChange={(e) => setMemberForm(prev => ({ ...prev, linkedin: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          placeholder="https://linkedin.com/in/..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Facebook</label>
                        <input
                          type="url"
                          value={memberForm.facebook}
                          onChange={(e) => setMemberForm(prev => ({ ...prev, facebook: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          placeholder="https://facebook.com/..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Twitter/X</label>
                        <input
                          type="url"
                          value={memberForm.twitter}
                          onChange={(e) => setMemberForm(prev => ({ ...prev, twitter: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          placeholder="https://x.com/..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Instagram</label>
                        <input
                          type="url"
                          value={memberForm.instagram}
                          onChange={(e) => setMemberForm(prev => ({ ...prev, instagram: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                          placeholder="https://instagram.com/..."
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="memberIsActive"
                      checked={memberForm.isActive}
                      onChange={(e) => setMemberForm(prev => ({ ...prev, isActive: e.target.checked }))}
                        className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <label htmlFor="memberIsActive" className="text-sm font-medium text-gray-700">
                      Aktiv
                      </label>
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-6">
                      <button
                        type="button"
                       onClick={() => setShowMemberModal(false)}
                       className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                      >
                       İptal Et
                      </button>
                      <button
                        type="submit"
                       className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors duration-200"
                      >
                       {editingMember ? 'Kaydet' : 'Ekle'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default Team;
