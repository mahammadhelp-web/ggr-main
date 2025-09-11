import React, { useState } from 'react';
import Head from 'next/head';
import AdminLayout from '../../../components/admin/AdminLayout';
import ProtectedRoute from '../../../components/admin/ProtectedRoute';
import { useAnalytics } from '../../../hooks/useAnalytics';
import { 
  HiEye, 
  HiUsers, 
  HiGlobe, 
  HiDeviceMobile, 
  HiDesktopComputer,
  HiTrendingUp,
  HiTrendingDown,
  HiRefresh,
  HiCalendar,
  HiClock,
  HiLink,
  HiChartBar
} from 'react-icons/hi';

const Analytics: React.FC = () => {
  const [dateRange, setDateRange] = useState('7'); // 7, 30, 90 days
  const { data: analyticsData, loading, error, refresh } = useAnalytics(dateRange);

  const handleRefresh = () => {
    refresh();
  };

  const handleDateRangeChange = (range: string) => {
    setDateRange(range);
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString('tr-TR');
  };

  const formatPercentage = (num: number) => {
    return `${num.toFixed(1)}%`;
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) {
      return <HiTrendingUp className="w-4 h-4 text-green-500" />;
    } else if (current < previous) {
      return <HiTrendingDown className="w-4 h-4 text-red-500" />;
    }
    return <HiTrendingUp className="w-4 h-4 text-gray-400" />;
  };

  const getTrendColor = (current: number, previous: number) => {
    if (current > previous) return 'text-green-600';
    if (current < previous) return 'text-red-600';
    return 'text-gray-600';
  };

  if (loading && !analyticsData) {
    return (
      <ProtectedRoute>
        <AdminLayout currentPage="/admin/analytics">
          <Head>
            <title>Admin - Analitik</title>
          </Head>
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
              <HiRefresh className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Analitik veriler yükleniyor</h3>
              <p className="text-gray-600">Lütfen bekleyin...</p>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute>
        <AdminLayout currentPage="/admin/analytics">
          <Head>
            <title>Admin - Analitik</title>
          </Head>
          <div className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Analitik</h1>
              <p className="text-red-600 mt-2">Bir hata oluştu: {error}</p>
            </div>
            <button 
              onClick={handleRefresh}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Tekrar dene
            </button>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (!analyticsData) {
    return (
      <ProtectedRoute>
        <AdminLayout currentPage="/admin/analytics">
          <Head>
            <title>Admin - Analitik</title>
          </Head>
          <div className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Analitik</h1>
              <p className="text-gray-600 mt-2">Veri bulunamadı</p>
              <button 
                onClick={handleRefresh}
                className="mt-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Tekrar dene
              </button>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="/admin/analytics">
        <Head>
          <title>Admin - Analitik</title>
          <link rel="icon" href="/uploads/icon_white.svg" />
        </Head>
        <div className="space-y-6 relative">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-primary-100 rounded-xl">
                <HiChartBar className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Analitik</h1>
                <p className="text-gray-600">Ziyaretçi istatistikleri ve site performansı</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center bg-white rounded-xl border border-gray-200 p-1">
                {['7','30','90'].map((range) => (
                  <button
                    key={range}
                    onClick={() => handleDateRangeChange(range)}
                    disabled={loading}
                    className={`px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                      dateRange === range
                        ? 'bg-primary-600 text-white shadow-sm'
                        : 'text-gray-700 hover:bg-gray-50'
                    } ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    {range === '7' && 'Son 7 gün'}
                    {range === '30' && 'Son 30 gün'}
                    {range === '90' && 'Son 90 gün'}
                  </button>
                ))}
              </div>
              <button
                onClick={handleRefresh}
                disabled={loading}
                className={`px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 flex items-center space-x-2 transition-all duration-200 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {loading ? (
                  <>
                    <HiRefresh className="w-4 h-4 animate-spin" />
                    <span>Yükleniyor...</span>
                  </>
                ) : (
                  <>
                    <HiRefresh className="w-4 h-4" />
                    <span>Yenile</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Inline refresh overlay when reloading with data */}
          {loading && analyticsData && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] rounded-2xl z-10 flex items-center justify-center">
              <div className="text-center">
                <HiRefresh className="w-10 h-10 text-primary-600 animate-spin mx-auto mb-3" />
                <p className="text-gray-700">Veriler güncelleniyor...</p>
              </div>
            </div>
          )}

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                  <HiEye className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex items-center space-x-1">
                  {getTrendIcon(analyticsData.percentageChanges.pageViews, 0)}
                  <span className={`text-sm font-medium ${getTrendColor(analyticsData.percentageChanges.pageViews, 0)}`}>
                    {analyticsData.percentageChanges.pageViews >= 0 ? '+' : ''}{formatPercentage(analyticsData.percentageChanges.pageViews)}
                  </span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {formatNumber(analyticsData.totalStats.totalPageViews)}
              </h3>
              <p className="text-gray-600 text-sm">Toplam Sayfa Görüntülemeleri</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                  <HiUsers className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex items-center space-x-1">
                  {getTrendIcon(analyticsData.percentageChanges.uniqueVisitors, 0)}
                  <span className={`text-sm font-medium ${getTrendColor(analyticsData.percentageChanges.uniqueVisitors, 0)}`}>
                    {analyticsData.percentageChanges.uniqueVisitors >= 0 ? '+' : ''}{formatPercentage(analyticsData.percentageChanges.uniqueVisitors)}
                  </span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {formatNumber(analyticsData.totalStats.totalUniqueVisitors)}
              </h3>
              <p className="text-gray-600 text-sm">Benzersiz Ziyaretçiler</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                  <HiClock className="w-6 h-6 text-purple-600" />
                </div>
                <div className="flex items-center space-x-1">
                  {getTrendIcon(analyticsData.percentageChanges.sessionDuration, 0)}
                  <span className={`text-sm font-medium ${getTrendColor(analyticsData.percentageChanges.sessionDuration, 0)}`}>
                    {analyticsData.percentageChanges.sessionDuration >= 0 ? '+' : ''}{formatPercentage(analyticsData.percentageChanges.sessionDuration)}
                  </span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {Math.round(analyticsData.totalStats.averageSessionDuration / 60)} dk
              </h3>
              <p className="text-gray-600 text-sm">Ortalama Oturum Süresi</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
                  <HiGlobe className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex items-center space-x-1">
                  {getTrendIcon(analyticsData.percentageChanges.bounceRate, 0)}
                  <span className={`text-sm font-medium ${getTrendColor(analyticsData.percentageChanges.bounceRate, 0)}`}>
                    {analyticsData.percentageChanges.bounceRate >= 0 ? '+' : ''}{formatPercentage(analyticsData.percentageChanges.bounceRate)}
                  </span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {formatPercentage(analyticsData.totalStats.bounceRate)}
              </h3>
              <p className="text-gray-600 text-sm">Hemen Çıkma Oranı</p>
            </div>
          </div>

          {/* Charts and Detailed Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Visitor Trends Chart */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Ziyaretçi Trendleri</h3>
              <div className="h-64 bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Sayfa görüntülemeleri</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Benzersiz ziyaretçiler</span>
                    </div>
                  </div>
                </div>
                                 <div className="h-48 flex items-end justify-between space-x-1">
                   {analyticsData.visitorStats.length > 0 ? (
                     analyticsData.visitorStats.map((stat, index) => {
                       const maxValue = Math.max(...analyticsData.visitorStats.map(s => s.pageViews));
                       const height1 = maxValue > 0 ? (stat.pageViews / maxValue) * 100 : 0;
                       const height2 = maxValue > 0 ? (stat.uniqueVisitors / maxValue) * 100 : 0;
                       
                       return (
                         <div key={stat._id} className="flex-1 flex flex-col items-center space-y-1">
                           <div className="flex items-end space-x-1 w-full">
                             <div 
                               className="bg-blue-500 rounded-t w-full hover:bg-blue-600 transition-colors cursor-pointer"
                               style={{ height: `${height1}%` }}
                               title={`${stat.date}: ${stat.pageViews} görüntüleme`}
                             ></div>
                             <div 
                               className="bg-green-500 rounded-t w-full hover:bg-green-600 transition-colors cursor-pointer"
                               style={{ height: `${height2}%` }}
                               title={`${stat.date}: ${stat.uniqueVisitors} benzersiz ziyaretçi`}
                             ></div>
                           </div>
                           <span className="text-xs text-gray-500 text-center">
                             {new Date(stat.date).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })}
                           </span>
                         </div>
                       );
                     })
                   ) : (
                     <div className="flex items-center justify-center h-full text-gray-500">
                       <p>Şu anda ziyaretçi istatistiği yok</p>
                     </div>
                   )}
                 </div>
              </div>
            </div>

            {/* Device Distribution */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cihaz Dağılımı</h3>
              <div className="space-y-4">
                {analyticsData.deviceStats.length > 0 ? (
                  analyticsData.deviceStats.map((device, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                          {device.device === 'Mobil' ? (
                            <HiDeviceMobile className="w-4 h-4 text-gray-600" />
                          ) : device.device === 'Masaüstü' ? (
                            <HiDesktopComputer className="w-4 h-4 text-gray-600" />
                          ) : (
                            <HiGlobe className="w-4 h-4 text-gray-600" />
                          )}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{device.device}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary-600 h-2 rounded-full"
                            style={{ width: `${(device.count / analyticsData.deviceStats.reduce((sum, d) => sum + d.count, 0)) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-12 text-right">
                          {formatPercentage((device.count / analyticsData.deviceStats.reduce((sum, d) => sum + d.count, 0)) * 100)}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Şu anda cihaz istatistiği yok</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Page Performance and Referrer Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                         {/* Top Pages */}
             <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
               <h3 className="text-lg font-semibold text-gray-900 mb-4">En Popüler Sayfalar</h3>
               <div className="space-y-3">
                 {analyticsData.pageStats.length > 0 ? (
                   analyticsData.pageStats.slice(0, 5).map((page, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                        <span className="text-sm font-semibold text-primary-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{page.page}</p>
                        <p className="text-xs text-gray-500">{formatNumber(page.uniqueVisitors)} benzersiz ziyaretçi</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">{formatNumber(page.pageViews)}</p>
                      <p className="text-xs text-gray-500">görüntüleme</p>
                    </div>
                  </div>
                ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                                         <p>Şu anda sayfa istatistiği yok</p>
                  </div>
                )}
              </div>
            </div>

            {/* Top Referrers */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Ana Kaynaklar</h3>
              <div className="space-y-3">
                {analyticsData.referrerStats.length > 0 ? (
                  analyticsData.referrerStats.slice(0, 5).map((referrer, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                          <HiLink className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {referrer.referrer}
                          </p>
                          <p className="text-xs text-gray-500">{formatNumber(referrer.count)} ziyaret</p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">
                        {formatPercentage(referrer.percentage)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Şu anda yönlendiren istatistiği yok</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Hourly Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Saatlik Aktivite</h3>
            <div className="h-48 flex items-end justify-between space-x-1">
              {analyticsData.hourlyStats.length > 0 ? (
                analyticsData.hourlyStats.map((hour, index) => {
                  const maxValue = Math.max(...analyticsData.hourlyStats.map(h => h.pageViews));
                  const height = maxValue > 0 ? (hour.pageViews / maxValue) * 100 : 0;
                  
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center space-y-2">
                      <div 
                        className="bg-primary-500 rounded-t w-full hover:bg-primary-600 transition-colors cursor-pointer"
                        style={{ height: `${height}%` }}
                        title={`${hour.hour}:00 - ${hour.pageViews} görüntüleme`}
                      ></div>
                      <span className="text-xs text-gray-500 text-center">
                        {hour.hour}:00
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>Şu anda saatlik aktivite istatistiği yok</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default Analytics;
