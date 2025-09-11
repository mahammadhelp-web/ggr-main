import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import AdminLayout from '../../components/admin/AdminLayout';
import ProtectedRoute from '../../components/admin/ProtectedRoute';
import { 
  HiSave, 
  HiRefresh, 
  HiEye, 
  HiGlobe, 
  HiTag, 
  HiExclamation, 
  HiCheckCircle,
  HiXCircle,
  HiDocumentText,
  HiSearch,
  HiChartBar,
  HiInformationCircle,
  HiLightBulb,
  HiShieldCheck
} from 'react-icons/hi';
import { useSEOSettings } from '../../hooks/useSEOSettings';

const SEO: React.FC = () => {
  const {
    seoSettings,
    isLoading,
    isSaving,
    error,
    saveSettings,
    resetSettings
  } = useSEOSettings();

  const [isSaved, setIsSaved] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [localSettings, setLocalSettings] = useState({
    pageTitle: '',
    metaDescription: '',
    keywords: [] as string[],
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    canonicalUrl: '',
    robots: 'index, follow'
  });

  // Update local settings when SEO settings are loaded
  useEffect(() => {
    if (seoSettings) {
      setLocalSettings(seoSettings);
    }
  }, [seoSettings]);

  const handleInputChange = (field: string, value: string | string[]) => {
    setLocalSettings(prev => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };

  const handleKeywordsChange = (value: string) => {
    const keywords = value.split(',').map(k => k.trim()).filter(k => k);
    handleInputChange('keywords', keywords);
  };

  // Validation functions
  const isValidUrl = (url: string) => {
    if (!url) return true; // Allow empty URLs
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const isPageTitleValid = localSettings.pageTitle.length <= 60 && localSettings.pageTitle.length > 0;
  const isMetaDescriptionValid = localSettings.metaDescription.length <= 160 && localSettings.metaDescription.length > 0;
  const isCanonicalUrlValid = localSettings.canonicalUrl && isValidUrl(localSettings.canonicalUrl);
  const isFormValid = isPageTitleValid && isMetaDescriptionValid && 
    localSettings.ogTitle && localSettings.ogDescription && isCanonicalUrlValid;

  // Calculate SEO score
  const calculateSEOScore = () => {
    let score = 0;
    
    // Page title (20 points)
    if (localSettings.pageTitle.length > 0) {
      if (localSettings.pageTitle.length <= 60) {
        score += 20;
      } else {
        score += Math.max(0, 20 - (localSettings.pageTitle.length - 60));
      }
    }
    
    // Meta description (20 points)
    if (localSettings.metaDescription.length > 0) {
      if (localSettings.metaDescription.length <= 160) {
        score += 20;
      } else {
        score += Math.max(0, 20 - (localSettings.metaDescription.length - 160));
      }
    }
    
    // Keywords (15 points)
    if (localSettings.keywords.length >= 3) {
      score += 15;
    } else {
      score += (localSettings.keywords.length / 3) * 15;
    }
    
    // OG Title (15 points)
    if (localSettings.ogTitle) score += 15;
    
    // OG Description (15 points)
    if (localSettings.ogDescription) score += 15;
    
    // Canonical URL (15 points)
    if (isCanonicalUrlValid) score += 15;
    
    return Math.min(100, score);
  };

  const handleSave = async () => {
    // Validate before saving
    if (localSettings.pageTitle.length > 60) {
      return;
    }
    if (localSettings.metaDescription.length > 160) {
      return;
    }
    
    // Show confirmation if there are significant changes
    if (hasChanges) {
      const confirmed = window.confirm('SEO parametrelerini kaydetmek istediğinizden emin misiniz?');
      if (!confirmed) return;
    }
    
    const success = await saveSettings(localSettings);
    if (success) {
      setIsSaved(true);
      setHasChanges(false);
      setTimeout(() => setIsSaved(false), 3000);
    }
  };

  const handleReset = async () => {
    await resetSettings();
    setIsSaved(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    if (score >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreText = (score: number) => {
    if (score >= 80) return 'Mükemmel';
    if (score >= 60) return 'İyi';
    if (score >= 40) return 'Orta';
    return 'Zayıf';
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <AdminLayout currentPage="/admin/seo">
          <Head>
            <title>Admin - SEO</title>
          </Head>
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
              <HiRefresh className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">SEO Parametreleri Yükleniyor</h3>
              <p className="text-gray-600">Lütfen bekleyin...</p>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="/admin/seo">
      <Head>
        <title>Admin - SEO</title>
        <link rel="icon" href="/uploads/icon_white.svg" />
      </Head>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-100 rounded-xl">
              <HiSearch className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">SEO Yönetimi</h1>
              <p className="text-gray-600">Sitenizin arama motoru optimizasyonu</p>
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
              onClick={handleSave}
              disabled={isSaving || !isFormValid}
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
        {isSaved && (
          <div className="flex items-center space-x-3 p-4 bg-green-50 border border-green-200 rounded-xl animate-fade-in">
            <HiCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <span className="text-green-800 font-medium">SEO parametreleri başarıyla kaydedildi!</span>
            <button
              onClick={() => setIsSaved(false)}
              className="ml-auto text-green-600 hover:text-green-800"
            >
              <HiXCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-xl animate-fade-in">
            <HiExclamation className="w-5 h-5 text-red-600 flex-shrink-0" />
            <span className="text-red-800 font-medium">{error}</span>
            <button
              onClick={() => window.location.reload()}
              className="ml-auto text-red-600 hover:text-red-800"
            >
              <HiXCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* SEO Score Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <HiChartBar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">SEO Skoru</h2>
                <p className="text-gray-600">Mevcut SEO performansınız</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold px-4 py-2 rounded-full ${getScoreColor(calculateSEOScore())}`}>
                {calculateSEOScore()}/100
              </div>
              <p className="text-sm text-gray-600 mt-1">{getScoreText(calculateSEOScore())}</p>
            </div>
          </div>
        </div>

        {/* Main Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main SEO Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic SEO */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <HiEye className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Temel SEO Parametreleri</h2>
              </div>
              
              <div className="space-y-6">
                {/* Page Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sayfa Başlığı <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={localSettings.pageTitle}
                      onChange={(e) => handleInputChange('pageTitle', e.target.value)}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 ${
                        localSettings.pageTitle.length > 0
                          ? localSettings.pageTitle.length <= 60
                            ? 'border-green-300'
                            : 'border-red-300'
                          : 'border-gray-300'
                      }`}
                      placeholder="Sayfa başlığını girin"
                      disabled={isSaving}
                    />
                    {localSettings.pageTitle.length > 0 && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        {localSettings.pageTitle.length <= 60 ? (
                          <HiCheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <HiXCircle className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-2">
                      <span>{localSettings.pageTitle.length}/60 karakter</span>
                      <span className={localSettings.pageTitle.length > 60 ? 'text-red-500' : ''}>
                        {Math.round((localSettings.pageTitle.length / 60) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          localSettings.pageTitle.length > 60 
                            ? 'bg-red-500' 
                            : localSettings.pageTitle.length > 45 
                              ? 'bg-green-500' 
                              : 'bg-blue-500'
                        }`}
                        style={{ width: `${Math.min((localSettings.pageTitle.length / 60) * 100, 100)}%` }}
                      ></div>
                    </div>
                    
                    {localSettings.pageTitle.length > 60 && (
                      <p className="text-xs text-red-500 mt-2 flex items-center space-x-1">
                        <HiExclamation className="w-4 h-4" />
                        <span>Başlık çok uzun! Google 60 karakterden fazlasını göstermeyebilir.</span>
                      </p>
                    )}
                    {localSettings.pageTitle.length === 0 && (
                      <p className="text-xs text-yellow-500 mt-2 flex items-center space-x-1">
                        <HiLightBulb className="w-4 h-4" />
                        <span>Sayfa başlığı SEO için çok önemlidir</span>
                      </p>
                    )}
                    {localSettings.pageTitle.length > 0 && localSettings.pageTitle.length <= 45 && (
                      <p className="text-xs text-blue-500 mt-2 flex items-center space-x-1">
                        <HiInformationCircle className="w-4 h-4" />
                        <span>Başlık çok kısa. 45-60 karakter arası optimaldir</span>
                      </p>
                    )}
                    {localSettings.pageTitle.length >= 45 && localSettings.pageTitle.length <= 60 && (
                      <p className="text-xs text-green-500 mt-2 flex items-center space-x-1">
                        <HiCheckCircle className="w-4 h-4" />
                        <span>Başlık optimal uzunlukta!</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Meta Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Meta Açıklama <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <textarea
                      value={localSettings.metaDescription}
                      onChange={(e) => handleInputChange('metaDescription', e.target.value)}
                      rows={3}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 ${
                        localSettings.metaDescription.length > 0
                          ? localSettings.metaDescription.length <= 160
                            ? 'border-green-300'
                            : 'border-red-300'
                          : 'border-gray-300'
                      }`}
                      placeholder="Meta açıklamasını girin"
                      disabled={isSaving}
                    />
                    {localSettings.metaDescription.length > 0 && (
                      <div className="absolute right-3 top-3">
                        {localSettings.metaDescription.length <= 160 ? (
                          <HiCheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <HiXCircle className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-2">
                      <span>{localSettings.metaDescription.length}/160 karakter</span>
                      <span className={localSettings.metaDescription.length > 160 ? 'text-red-500' : ''}>
                        {Math.round((localSettings.metaDescription.length / 160) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          localSettings.metaDescription.length > 160 
                            ? 'bg-red-500' 
                            : localSettings.metaDescription.length > 120 
                              ? 'bg-green-500' 
                              : 'bg-blue-500'
                        }`}
                        style={{ width: `${Math.min((localSettings.metaDescription.length / 160) * 100, 100)}%` }}
                      ></div>
                    </div>
                    
                    {localSettings.metaDescription.length > 160 && (
                      <p className="text-xs text-red-500 mt-2 flex items-center space-x-1">
                        <HiExclamation className="w-4 h-4" />
                        <span>Açıklama çok uzun! Google 160 karakterden fazlasını göstermeyebilir.</span>
                      </p>
                    )}
                    {localSettings.metaDescription.length === 0 && (
                      <p className="text-xs text-yellow-500 mt-2 flex items-center space-x-1">
                        <HiLightBulb className="w-4 h-4" />
                        <span>Meta açıklama arama sonuçlarında görünür</span>
                      </p>
                    )}
                    {localSettings.metaDescription.length > 0 && localSettings.metaDescription.length <= 120 && (
                      <p className="text-xs text-blue-500 mt-2 flex items-center space-x-1">
                        <HiInformationCircle className="w-4 h-4" />
                        <span>Açıklama çok kısa. 120-160 karakter arası optimaldir</span>
                      </p>
                    )}
                    {localSettings.metaDescription.length >= 120 && localSettings.metaDescription.length <= 160 && (
                      <p className="text-xs text-green-500 mt-2 flex items-center space-x-1">
                        <HiCheckCircle className="w-4 h-4" />
                        <span>Açıklama optimal uzunlukta!</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Keywords */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Anahtar Kelimeler
                  </label>
                  <input
                    type="text"
                    value={localSettings.keywords.join(', ')}
                    onChange={(e) => handleKeywordsChange(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                    placeholder="anahtar kelime1, anahtar kelime2, anahtar kelime3"
                    disabled={isSaving}
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Anahtar kelimeleri virgülle ayırın. En az 3 anahtar kelime önerilir.
                  </p>
                  {localSettings.keywords.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {localSettings.keywords.map((keyword, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {keyword}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Open Graph Settings */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <HiGlobe className="w-6 h-6 text-purple-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Open Graph Ayarları</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    OG Başlık <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={localSettings.ogTitle}
                    onChange={(e) => handleInputChange('ogTitle', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                    placeholder="Sosyal medyada görünecek başlık"
                    disabled={isSaving}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    OG Açıklama <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={localSettings.ogDescription}
                    onChange={(e) => handleInputChange('ogDescription', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                    placeholder="Sosyal medyada görünecek açıklama"
                    disabled={isSaving}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    OG Görsel
                  </label>
                  <input
                    type="url"
                    value={localSettings.ogImage}
                    onChange={(e) => handleInputChange('ogImage', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                    placeholder="https://example.com/image.jpg"
                    disabled={isSaving}
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Sosyal medyada paylaşıldığında görünecek görsel (1200x630px önerilir)
                  </p>
                </div>
              </div>
            </div>

            {/* Technical SEO */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-green-100 rounded-lg">
                  <HiShieldCheck className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Teknik SEO</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Canonical URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    value={localSettings.canonicalUrl}
                    onChange={(e) => handleInputChange('canonicalUrl', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 ${
                      localSettings.canonicalUrl && !isValidUrl(localSettings.canonicalUrl)
                        ? 'border-red-300'
                        : 'border-gray-300'
                    }`}
                    placeholder="https://example.com/sayfa"
                    disabled={isSaving}
                  />
                  {localSettings.canonicalUrl && !isValidUrl(localSettings.canonicalUrl) && (
                    <p className="text-xs text-red-500 mt-2 flex items-center space-x-1">
                      <HiExclamation className="w-4 h-4" />
                      <span>Geçerli bir URL girin</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Robots Direktifi
                  </label>
                  <select
                    value={localSettings.robots}
                    onChange={(e) => handleInputChange('robots', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                    disabled={isSaving}
                  >
                    <option value="index, follow">Index, Follow</option>
                    <option value="noindex, follow">No Index, Follow</option>
                    <option value="index, nofollow">Index, No Follow</option>
                    <option value="noindex, nofollow">No Index, No Follow</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-2">
                    Arama motorlarının bu sayfayı nasıl işleyeceğini belirler
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - SEO Preview & Tips */}
          <div className="space-y-6">
            {/* Google Preview */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <HiSearch className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Google Önizleme</h3>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="text-sm">
                  <div className="text-blue-700 font-medium mb-1 truncate">
                    {localSettings.canonicalUrl || 'https://example.com'}
                  </div>
                  <div className="text-green-700 text-lg font-medium mb-1 truncate">
                    {localSettings.pageTitle || 'Sayfa başlığı burada görünecek'}
                  </div>
                  <div className="text-gray-600 text-sm line-clamp-2">
                    {localSettings.metaDescription || 'Meta açıklama burada görünecek...'}
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-gray-500 mt-3">
                Bu, Google arama sonuçlarında nasıl görüneceğinizin yaklaşık halidir
              </p>
            </div>

            {/* SEO Tips */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <HiLightBulb className="w-5 h-5 text-yellow-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">SEO İpuçları</h3>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-2">
                  <HiCheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Başlık 45-60 karakter arasında olmalı</span>
                </div>
                <div className="flex items-start space-x-2">
                  <HiCheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Meta açıklama 120-160 karakter arasında olmalı</span>
                </div>
                <div className="flex items-start space-x-2">
                  <HiCheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>En az 3 anahtar kelime kullanın</span>
                </div>
                <div className="flex items-start space-x-2">
                  <HiCheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Canonical URL'yi doğru ayarlayın</span>
                </div>
                <div className="flex items-start space-x-2">
                  <HiCheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Open Graph etiketlerini doldurun</span>
                </div>
              </div>
            </div>

            {/* Form Status */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <HiDocumentText className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Form Durumu</h3>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Genel Durum:</span>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    isFormValid 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {isFormValid ? 'Hazır' : 'Hatalar var'}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Sayfa Başlığı:</span>
                    {isPageTitleValid ? (
                      <HiCheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <HiXCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Meta Açıklama:</span>
                    {isMetaDescriptionValid ? (
                      <HiCheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <HiXCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>OG Başlık:</span>
                    {localSettings.ogTitle ? (
                      <HiCheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <HiXCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>OG Açıklama:</span>
                    {localSettings.ogDescription ? (
                      <HiCheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <HiXCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Canonical URL:</span>
                    {isCanonicalUrlValid ? (
                      <HiCheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <HiXCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                </div>
              </div>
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
                  onClick={handleSave}
                  disabled={isSaving || !isFormValid}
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

export default SEO;
