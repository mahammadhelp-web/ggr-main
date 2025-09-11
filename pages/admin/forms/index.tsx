import React, { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import { HiDocumentText, HiPlus, HiRefresh, HiPencil, HiTrash, HiCheckCircle, HiXCircle, HiExclamation } from 'react-icons/hi';
import AdminLayout from '../../../components/admin/AdminLayout';
import ProtectedRoute from '../../../components/admin/ProtectedRoute';

type FormItem = {
  _id: string;
  title: string;
  url: string;
  active: boolean;
  order: number;
  createdAt?: string;
};

const AdminFormsPage: React.FC = () => {
  const [forms, setForms] = useState<FormItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editing, setEditing] = useState<FormItem | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formActive, setFormActive] = useState(true);
  const [formOrder, setFormOrder] = useState<number>(0);

  const resetModal = () => {
    setEditing(null);
    setFormTitle('');
    setFormUrl('');
    setFormActive(true);
    setFormOrder(0);
  };

  const openCreateModal = () => {
    resetModal();
    setIsModalOpen(true);
  };

  const openEditModal = (item: FormItem) => {
    setEditing(item);
    setFormTitle(item.title);
    setFormUrl(item.url);
    setFormActive(item.active);
    setFormOrder(item.order || 0);
    setIsModalOpen(true);
  };

  const fetchForms = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/admin/forms');
      if (!res.ok) throw new Error('Formlar yüklenemedi');
      const json = await res.json();
      const rows: FormItem[] = (json?.data || []).map((f: any) => ({
        _id: String(f._id),
        title: f.title,
        url: f.url,
        active: !!f.active,
        order: Number(f.order) || 0,
        createdAt: f.createdAt
      }));
      setForms(rows);
    } catch (e: any) {
      setError(e?.message || 'Formlar yüklenemedi');
      setForms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForms();
  }, []);

  const handleSave = async () => {
    try {
      if (!formTitle || !formUrl) {
        alert('Başlık ve bağlantı zorunludur');
        return;
      }
      const payload = { title: formTitle, url: formUrl, active: formActive, order: formOrder };
      if (editing) {
        const res = await fetch(`/api/admin/forms/${editing._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Güncellenemedi');
      } else {
        const res = await fetch('/api/admin/forms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Oluşturulamadı');
      }
      setIsModalOpen(false);
      await fetchForms();
    } catch (e: any) {
      alert(e?.message || 'İşlem başarısız');
    }
  };

  const handleDelete = async (item: FormItem) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    try {
      const res = await fetch(`/api/admin/forms/${item._id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Silinemedi');
      await fetchForms();
    } catch (e: any) {
      alert(e?.message || 'Silme başarısız');
    }
  };

  const sorted = useMemo(() => {
    return [...forms].sort((a, b) => (a.order - b.order) || (new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()));
  }, [forms]);

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="/admin/forms">
        <Head>
          <title>Admin - Formlar</title>
          <link rel="icon" href="/uploads/icon_white.svg" />
        </Head>
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-primary-100 rounded-xl">
                <HiDocumentText className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Form Yönetimi</h1>
                <p className="text-gray-600">Header menüsünde görünecek formları yönetin</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchForms}
                disabled={loading}
                className="p-2 text-gray-400 hover:text-gray-600 disabled:text-gray-300 transition-colors"
                title="Yenile"
              >
                <HiRefresh className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button onClick={openCreateModal} className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all duration-200 shadow-sm hover:shadow-md">
                <HiPlus className="w-5 h-5" />
                Yeni Form
              </button>
            </div>
          </div>

          {/* Messages */}
          {error && (
            <div className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-xl">
              <HiExclamation className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span className="text-red-800 font-medium">{error}</span>
              <button onClick={() => setError(null)} className="ml-auto text-red-600 hover:text-red-800">
                <HiXCircle className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="text-gray-600">Toplam {sorted.length} kayıt</div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Başlık</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bağlantı</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durum</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sıra</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sorted.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-normal text-sm font-medium text-gray-900">{item.title}</td>
                      <td className="px-6 py-4 whitespace-normal text-sm">
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline break-all">{item.url}</a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${item.active ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                          {item.active ? (
                            <>
                              <HiCheckCircle className="w-3 h-3 mr-1" /> Aktif
                            </>
                          ) : (
                            <>
                              <HiXCircle className="w-3 h-3 mr-1" /> Pasif
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{item.order}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button onClick={() => openEditModal(item)} className="p-2 text-primary-600 hover:text-primary-900 hover:bg-primary-50 rounded-lg transition-all duration-200" title="Düzenle">
                            <HiPencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(item)} className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all duration-200" title="Sil">
                            <HiTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!loading && sorted.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-gray-600">Kayıt bulunamadı</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Formu Düzenle' : 'Yeni Form'}</h2>
                  <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700">✕</button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Başlık</label>
                    <input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="Örn: Kayıt Formu" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bağlantı (URL)</label>
                    <input value={formUrl} onChange={(e) => setFormUrl(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="https://..." />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={formActive} onChange={(e) => setFormActive(e.target.checked)} />
                      <span>Aktif</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <span>Sıra:</span>
                      <input type="number" value={formOrder} onChange={(e) => setFormOrder(parseInt(e.target.value || '0', 10))} className="w-24 border border-gray-300 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                  <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50">İptal</button>
                  <button onClick={handleSave} className="px-4 py-2 rounded-xl bg-primary-600 text-white hover:bg-primary-700">Kaydet</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default AdminFormsPage;


