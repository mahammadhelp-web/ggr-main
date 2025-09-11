'use client'

import React, { useState } from 'react'
import Head from 'next/head'
import AdminLayout from '../../components/admin/AdminLayout'
import ProtectedRoute from '../../components/admin/ProtectedRoute'
import { Button, Badge, Input, Textarea, Select, RadioGroup } from '../../components/ui'
import { 
  HiCheckCircle, HiExclamation, HiInformationCircle, HiXCircle,
  HiLightningBolt, HiTemplate
} from 'react-icons/hi'

const AdminDesignSystemPage: React.FC = () => {
  const [inputValue, setInputValue] = useState('')
  const [textareaValue, setTextareaValue] = useState('')
  const [selectValue, setSelectValue] = useState('')
  const [radioValue, setRadioValue] = useState('radio1')
  const [showDemoModal, setShowDemoModal] = useState(false)

  const selectOptions = [
    { value: 'option1', label: 'Seçenek 1' },
    { value: 'option2', label: 'Seçenek 2' },
    { value: 'option3', label: 'Seçenek 3' },
  ]

  const radioOptions = [
    { value: 'radio1', label: 'Seçim 1' },
    { value: 'radio2', label: 'Seçim 2' },
    { value: 'radio3', label: 'Seçim 3' },
  ]

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="/admin/design-system">
        <Head>
          <title>Admin - Dizayn Sistemi</title>
          <link rel="icon" href="/uploads/icon_white.svg" />
        </Head>

        <div className="space-y-10">
          {/* Başlık */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-primary-100 rounded-xl">
                <HiTemplate className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Dizayn Sistemi</h1>
                <p className="text-gray-600">Admin panelində istifadə edilən bütün UI elementlərinin vitrini</p>
              </div>
            </div>
            <Button icon="arrow" variant="outline" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Yuxarı</Button>
          </div>

          {/* Butonlar */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Buttonlar</h2>
            <div className="space-y-6">
              <div>
                <p className="text-sm text-gray-600 mb-2">Variantlar</p>
                <div className="flex flex-wrap gap-3">
                  <Button>Primary</Button>
                  <Button variant="outline-blue">Outline Blue</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="white">White</Button>
                  <Button variant="transparent">Transparent</Button>
                  <Button loading>Yüklənir</Button>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Ölçülər</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="md">Orta</Button>
                  <Button size="lg">Böyük</Button>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">İkonlar</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button icon="arrow">Ox</Button>
                  <Button icon="external">External</Button>
                  <Button icon="youtube">YouTube</Button>
                  <Button icon="calendar">Təqvim</Button>
                </div>
              </div>
            </div>
          </section>

          {/* Badge-lər */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Badge-lər</h2>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Badge variant="primary">Primary</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="transparent">Transparent</Badge>
              </div>
            </div>
          </section>

          {/* Form Elementləri */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Form Elementləri</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Input" placeholder="Mətn daxil edin" value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
              <Textarea label="Textarea" placeholder="Mətn daxil edin" value={textareaValue} onChange={(e) => setTextareaValue(e.target.value)} />
              <Select label="Select" options={selectOptions} value={selectValue} onChange={setSelectValue} />
              <RadioGroup label="Radio Qrupu" options={radioOptions} value={radioValue} onChange={setRadioValue} />
            </div>
          </section>

          {/* Cədvəl nümunələri */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Cədvəl Nümunələri</h2>
            <div className="space-y-6">
              {/* Normal cədvəl */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-gray-200 text-sm text-gray-600">Toplam 3 qeyd</div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ad</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarix</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[1,2,3].map(i => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Element {i}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                              <HiCheckCircle className="w-3 h-3 mr-1" /> Aktiv
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">12.09.2025</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Yüklənir vəziyyəti */}
              <div className="border border-gray-200 rounded-xl p-10 text-center text-gray-600">
                <div className="inline-flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  <span>Verilər yüklənir...</span>
                </div>
              </div>

              {/* Boş vəziyyət */}
              <div className="border border-gray-200 rounded-xl p-10 text-center">
                <p className="text-gray-500">Göstəriləcək məlumat yoxdur</p>
              </div>
            </div>
          </section>

          {/* Modal və mesajlar */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Modal və Geri Bildirim Mesajları</h2>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => setShowDemoModal(true)} icon="arrow">Demo Modal Aç</Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-200">
                  <HiInformationCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-700">Məlumat</p>
                    <p className="text-sm text-blue-700/80">Bu, informasiya xəbərdarlığı nümunəsidir.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
                  <HiCheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-700">Uğur</p>
                    <p className="text-sm text-green-700/80">Əməliyyat uğurla yerinə yetirildi.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-xl bg-yellow-50 border border-yellow-200">
                  <HiLightningBolt className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-700">Xəbərdarlıq</p>
                    <p className="text-sm text-yellow-700/80">Diqqət tələb edən vəziyyət mövcuddur.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
                  <HiExclamation className="w-5 h-5 text-red-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-red-700">Xəta</p>
                    <p className="text-sm text-red-700/80">Əməliyyat zamanı xəta baş verdi.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Demo Modal */}
          {showDemoModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Demo Modal</h3>
                  <button onClick={() => setShowDemoModal(false)} className="text-gray-500 hover:text-gray-700">✕</button>
                </div>
                <div className="p-6 space-y-4">
                  <p className="text-gray-700">Bu, admin dizayn sistemi üçün nümunə modaldır.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Ad" placeholder="Adınızı daxil edin" />
                    <Input label="Email" type="email" placeholder="email@example.com" />
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                  <button onClick={() => setShowDemoModal(false)} className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50">Bağla</button>
                  <button onClick={() => setShowDemoModal(false)} className="px-4 py-2 rounded-xl bg-primary-600 text-white hover:bg-primary-700">Yadda saxla</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </AdminLayout>
    </ProtectedRoute>
  )
}

export default AdminDesignSystemPage



