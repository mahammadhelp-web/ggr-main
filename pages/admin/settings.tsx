import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import AdminLayout from '../../components/admin/AdminLayout';
import ProtectedRoute from '../../components/admin/ProtectedRoute';
import { 
  HiSave, 
  HiRefresh, 
  HiGlobe, 
  HiMail, 
  HiPhone, 
  HiLocationMarker, 
  HiShare, 
  HiChartBar, 
  HiExclamation, 
  HiCheckCircle,
  HiXCircle,
  HiCog,
  HiEye,
  HiEyeOff,
  HiShieldCheck,
  HiInformationCircle
} from 'react-icons/hi';

interface SiteSettings {
  _id?: string;
  siteName: string;
  siteDescription: string;
  logo: string;
  favicon: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  socialMedia: {
    facebook: string;
    twitter: string;
    instagram: string;
    linkedin: string;
    youtube: string;
  };
  analytics: {
    googleAnalyticsId: string;
    facebookPixelId: string;
    googleTagManager: string;
  };
  maintenance: {
    isMaintenanceMode: boolean;
    maintenanceMessage: string;
  };
}

const Settings: React.FC = () => {
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    siteName: '',
    siteDescription: '',
    logo: '',
    favicon: '',
    contactEmail: '',
    contactPhone: '',
    address: '',
    socialMedia: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: '',
      youtube: ''
    },
    analytics: {
      googleAnalyticsId: '',
      facebookPixelId: '',
      googleTagManager: ''
    },
    maintenance: {
      isMaintenanceMode: false,
      maintenanceMessage: ''
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalSettings, setOriginalSettings] = useState<SiteSettings | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Load site settings on component mount
  useEffect(() => {
    loadSiteSettings();
  }, []);

  // Check for changes
  useEffect(() => {
    if (originalSettings) {
      const changed = JSON.stringify(siteSettings) !== JSON.stringify(originalSettings);
      setHasChanges(changed);
    }
  }, [siteSettings, originalSettings]);

  const loadSiteSettings = async () => {
    try {
      setIsLoadingData(true);
      const response = await fetch('/api/admin/site-settings');
      const result = await response.json();

      if (result.success) {
        setSiteSettings(result.data);
        setOriginalSettings(result.data);
      } else {
        throw new Error(result.message || 'Veriler yüklenemedi');
      }
    } catch (error) {
      console.error('Error loading site settings:', error);
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Veriler yüklenirken hata oluştu'
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setSiteSettings(prev => {
        const parentObj = prev[parent as keyof typeof prev] as Record<string, any>;
        return {
          ...prev,
          [parent]: {
            ...parentObj,
            [child]: value
          }
        };
      });
    } else {
      setSiteSettings(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSocialMediaChange = (platform: string, value: string) => {
    setSiteSettings(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [platform]: value
      }
    }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setMessage(null);

      const response = await fetch('/api/admin/site-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(siteSettings),
      });

      const result = await response.json();

      if (result.success) {
        setMessage({
          type: 'success',
          text: result.message || 'Site parametreleri başarıyla kaydedildi!'
        });
        setOriginalSettings(siteSettings);
        setHasChanges(false);
      } else {
        throw new Error(result.message || 'Veriler kaydedilemedi');
      }
    } catch (error) {
      console.error('Error saving site settings:', error);
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Veriler kaydedilirken hata oluştu'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (originalSettings) {
      setSiteSettings(originalSettings);
      setHasChanges(false);
      setMessage(null);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const validateForm = () => {
    if (!siteSettings.siteName.trim()) {
      showMessage('error', 'Site adı gerekli');
      return false;
    }
    if (!siteSettings.contactEmail.trim()) {
      showMessage('error', 'İletişim email adresi gerekli');
      return false;
    }
    if (siteSettings.contactEmail && !siteSettings.contactEmail.includes('@')) {
      showMessage('error', 'Geçerli bir email adresi girin');
      return false;
    }
    return true;
  };

  if (isLoadingData) {
    return (
      <ProtectedRoute>
        <AdminLayout currentPage="/admin/settings">
          <Head>
            <title>Admin - Site Parametreleri</title>
          </Head>
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
              <HiRefresh className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Site Parametreleri Yükleniyor</h3>
              <p className="text-gray-600">Lütfen bekleyin...</p>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="/admin/settings">
      <Head>
        <title>Admin - Site Parametreleri</title>
        <link rel="icon" href="/uploads/icon_white.svg" />
      </Head>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-100 rounded-xl">
              <HiCog className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Site Parametreleri</h1>
              <p className="text-gray-600">Site ayarlarını yönetin ve yapılandırın</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {hasChanges && (
              <button
                onClick={handleReset}
                disabled={isSaving}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed transition-all duration-200"
              >
                Sıfırla
              </button>
            )}
            <button
              onClick={() => {
                if (validateForm()) {
                  handleSave();
                }
              }}
              disabled={isSaving || !hasChanges}
              className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
            >
              {isSaving ? (
                <>
                  <HiRefresh className="w-5 h-5 animate-spin" />
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <HiSave className="w-5 h-5" />
                  <span>Kaydet</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Success/Error Messages */}
        {message && (
          <div className={`flex items-center space-x-3 p-4 rounded-xl border ${
            message.type === 'success' 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            {message.type === 'success' ? (
              <HiCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            ) : (
              <HiExclamation className="w-5 h-5 text-red-600 flex-shrink-0" />
            )}
            <span className={`font-medium ${
              message.type === 'success' ? 'text-green-800' : 'text-red-800'
            }`}>
              {message.text}
            </span>
            <button
              onClick={() => setMessage(null)}
              className="ml-auto text-gray-400 hover:text-gray-600"
            >
              <HiXCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Main Settings Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Settings */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <HiGlobe className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Temel Bilgiler</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Site Adı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={siteSettings.siteName}
                    onChange={(e) => handleInputChange('siteName', e.target.value)}
                    placeholder="Site adını girin"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Site Açıklaması
                  </label>
                  <textarea
                    value={siteSettings.siteDescription}
                    onChange={(e) => handleInputChange('siteDescription', e.target.value)}
                    placeholder="Site hakkında kısa açıklama"
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Logo URL
                  </label>
                  <input
                    type="url"
                    value={siteSettings.logo}
                    onChange={(e) => handleInputChange('logo', e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Favicon URL
                  </label>
                  <input
                    type="url"
                    value={siteSettings.favicon}
                    onChange={(e) => handleInputChange('favicon', e.target.value)}
                    placeholder="https://example.com/favicon.ico"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-green-100 rounded-lg">
                  <HiMail className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">İletişim Bilgileri</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Adresi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={siteSettings.contactEmail}
                    onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                    placeholder="info@example.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefon Numarası
                  </label>
                  <input
                    type="tel"
                    value={siteSettings.contactPhone}
                    onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                    placeholder="+90 555 123 45 67"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adres
                  </label>
                  <textarea
                    value={siteSettings.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Site adresini girin"
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Social Media */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <HiShare className="w-6 h-6 text-purple-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Sosyal Medya</h2>
              </div>
              
              <div className="space-y-4">
                {Object.entries(siteSettings.socialMedia).map(([platform, url]) => (
                  <div key={platform}>
                    <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                      {platform}
                    </label>
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => handleSocialMediaChange(platform, e.target.value)}
                      placeholder={`https://${platform}.com/kullaniciadi`}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Advanced Settings Toggle */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center justify-between w-full text-left"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <HiShieldCheck className="w-6 h-6 text-amber-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">Gelişmiş Ayarlar</h2>
                </div>
                <div className={`transform transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`}>
                  <HiRefresh className="w-5 h-5 text-gray-500" />
                </div>
              </button>

              {showAdvanced && (
                <div className="mt-6 space-y-6">
                  {/* Analytics */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
                      <HiChartBar className="w-5 h-5 text-blue-600" />
                      <span>Analitik</span>
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Google Analytics ID
                        </label>
                        <input
                          type="text"
                          value={siteSettings.analytics.googleAnalyticsId}
                          onChange={(e) => handleInputChange('analytics.googleAnalyticsId', e.target.value)}
                          placeholder="G-XXXXXXXXXX"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Facebook Pixel ID
                        </label>
                        <input
                          type="text"
                          value={siteSettings.analytics.facebookPixelId}
                          onChange={(e) => handleInputChange('analytics.facebookPixelId', e.target.value)}
                          placeholder="XXXXXXXXXX"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Google Tag Manager
                        </label>
                        <input
                          type="text"
                          value={siteSettings.analytics.googleTagManager}
                          onChange={(e) => handleInputChange('analytics.googleTagManager', e.target.value)}
                          placeholder="GTM-XXXXXXX"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Maintenance Mode */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
                      <HiExclamation className="w-5 h-5 text-orange-600" />
                      <span>Bakım Modu</span>
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id="maintenanceMode"
                          checked={siteSettings.maintenance.isMaintenanceMode}
                          onChange={(e) => handleInputChange('maintenance.isMaintenanceMode', e.target.checked)}
                          className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        />
                        <label htmlFor="maintenanceMode" className="text-sm font-medium text-gray-700">
                          Bakım modunu etkinleştir
                        </label>
                      </div>
                      {siteSettings.maintenance.isMaintenanceMode && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Bakım Mesajı
                          </label>
                          <textarea
                            value={siteSettings.maintenance.maintenanceMessage}
                            onChange={(e) => handleInputChange('maintenance.maintenanceMessage', e.target.value)}
                            placeholder="Site bakımda olduğunu belirten mesaj"
                            rows={3}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Save Button at Bottom */}
        {hasChanges && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-2 text-amber-600">
                <HiInformationCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Kaydedilmemiş değişiklikler var</span>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleReset}
                  disabled={isSaving}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed transition-all duration-200"
                >
                  Sıfırla
                </button>
                <button
                  onClick={() => {
                    if (validateForm()) {
                      handleSave();
                    }
                  }}
                  disabled={isSaving}
                  className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  {isSaving ? (
                    <>
                      <HiRefresh className="w-5 h-5 animate-spin" />
                      <span>Kaydediliyor...</span>
                    </>
                  ) : (
                    <>
                      <HiSave className="w-5 h-5" />
                      <span>Değişiklikleri Kaydet</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default Settings;