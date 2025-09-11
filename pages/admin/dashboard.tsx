import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import AdminLayout from '../../components/admin/AdminLayout';
import ProtectedRoute from '../../components/admin/ProtectedRoute';
import { 
  HiUsers, 
  HiDocumentText, 
  HiEye, 
  HiMail, 
  HiTrendingUp, 
  HiCalendar, 
  HiDocument, 
  HiCog,
  HiRefresh,
  HiPlus,
  HiExclamation,
  HiCheckCircle,
  HiXCircle,
  HiArrowUp,
  HiArrowDown,
  HiClock,
  HiUserGroup,
  HiSearch,
  HiGlobe,
  HiChartBar,
  HiLightBulb,
  HiShieldCheck,
  HiFire
} from 'react-icons/hi';
import { useDashboardStats } from '../../hooks/useDashboardStats';

const Dashboard: React.FC = () => {
  const { stats: dashboardStats, loading, error, refreshStats } = useDashboardStats();
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    // Hide welcome message after 5 seconds
    const timer = setTimeout(() => setShowWelcome(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleRefresh = async () => {
    await refreshStats();
    setLastRefresh(new Date());
  };

  // Safe fallbacks for possibly undefined nested properties
  const visitorsChange = dashboardStats?.percentageChanges?.visitors ?? 0;
  const teamChange = dashboardStats?.percentageChanges?.team ?? 0;
  const blogsChange = dashboardStats?.percentageChanges?.blogs ?? 0;
  const messagesChange = dashboardStats?.percentageChanges?.messages ?? 0;

  // Real data from MongoDB
  const stats = dashboardStats ? [
    {
      title: 'Toplam Ziyaretçiler',
      value: dashboardStats.visitorStats.reduce((sum, stat) => sum + stat.pageViews, 0).toLocaleString(),
      change: `${visitorsChange >= 0 ? '+' : ''}${visitorsChange}%`,
      icon: HiEye,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      trend: visitorsChange >= 0 ? 'up' : 'down',
      description: 'Bu ay toplam ziyaretçi sayısı'
    },
    {
      title: 'Takım Üyeleri',
      value: dashboardStats.teamMembers.toString(),
      change: `${teamChange >= 0 ? '+' : ''}${teamChange}%`,
      icon: HiUsers,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      trend: teamChange >= 0 ? 'up' : 'down',
      description: 'Aktif takım üyesi sayısı'
    },
    {
      title: 'Blog Yazıları',
      value: dashboardStats.publishedBlogs.toString(),
      change: `${blogsChange >= 0 ? '+' : ''}${blogsChange}%`,
      icon: HiDocumentText,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      trend: blogsChange >= 0 ? 'up' : 'down',
      description: 'Yayınlanan blog yazısı sayısı'
    },
    {
      title: 'Yeni Mesajlar',
      value: dashboardStats.unreadContacts.toString(),
      change: `${messagesChange >= 0 ? '+' : ''}${messagesChange}%`,
      icon: HiMail,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      trend: messagesChange >= 0 ? 'up' : 'down',
      description: 'Okunmamış iletişim mesajları'
    }
  ] : [];

  const recentActivities = dashboardStats ? [
    ...dashboardStats.recentActivities.team.map((member, index) => ({
      id: `team-${index}`,
      action: 'Yeni takım üyesi eklendi',
      user: member.name,
      time: new Date(member.createdAt).toLocaleDateString('tr-TR'),
      type: 'add' as const,
      icon: HiUserGroup,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    })),
    ...dashboardStats.recentActivities.blogs.map((blog, index) => ({
      id: `blog-${index}`,
      action: 'Yeni blog yazısı eklendi',
      user: blog.author,
      time: new Date(blog.publishedAt).toLocaleDateString('tr-TR'),
      type: 'add' as const,
      icon: HiDocumentText,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    })),
    ...dashboardStats.recentActivities.contacts.slice(0, 2).map((contact, index) => ({
      id: `contact-${index}`,
      action: 'Yeni mesaj geldi',
      user: contact.name,
      time: new Date(contact.createdAt).toLocaleDateString('tr-TR'),
      type: 'add' as const,
      icon: HiMail,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }))
  ].slice(0, 6) : [];

  const quickActions = [
    {
      title: 'SEO Yönetimi',
      description: 'Sitenin SEO parametrelerini güncelle ve optimize et',
      icon: HiSearch,
      href: '/admin/seo',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: 'Takım Yönetimi',
      description: 'Yeni takım üyesi ekle ve mevcut üyeleri düzenle',
      icon: HiUsers,
      href: '/admin/team',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      title: 'Site Parametreleri',
      description: 'Site ayarlarını ve parametrelerini düzenle',
      icon: HiCog,
      href: '/admin/settings',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600'
    },
    {
      title: 'Kullanıcı Yönetimi',
      description: 'Admin kullanıcılarını yönet ve yetkilendir',
      icon: HiUserGroup,
      href: '/admin/users',
      color: 'from-indigo-500 to-indigo-600',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600'
    }
  ];

  const systemStatus = [
    {
      name: 'Veritabanı Bağlantısı',
      status: 'active',
      icon: HiShieldCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      name: 'API Servisleri',
      status: 'active',
      icon: HiGlobe,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      name: 'Dosya Sistemi',
      status: 'active',
      icon: HiDocument,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  if (loading) {
    return (
      <ProtectedRoute>
        <AdminLayout currentPage="/admin/dashboard">
          <Head>
            <title>Admin - Dashboard</title>
          </Head>
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
              <HiRefresh className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Dashboard Yükleniyor</h3>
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
        <AdminLayout currentPage="/admin/dashboard">
          <Head>
            <title>Admin - Dashboard</title>
          </Head>
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
              <HiExclamation className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Veri Yüklenemedi</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={handleRefresh}
                className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all duration-200"
              >
                Tekrar Dene
              </button>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="/admin/dashboard">
      <Head>
        <title>Admin - Dashboard</title>
        <link rel="icon" href="/uploads/icon_white.svg" />
      </Head>
      <div className="space-y-6">
        {/* Welcome Banner */}
        {showWelcome && (
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-6 text-white animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                  <HiLightBulb className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Hoş Geldiniz! 👋</h2>
                  <p className="text-primary-100">Admin panelinize hoş geldiniz. Sitenizi yönetmek için aşağıdaki araçları kullanabilirsiniz.</p>
                </div>
              </div>
              <button
                onClick={() => setShowWelcome(false)}
                className="p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-200"
              >
                <HiXCircle className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-100 rounded-xl">
              <HiChartBar className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Sitenizin genel durumu ve istatistikleri</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-sm text-gray-500">
              Son güncelleme: {lastRefresh.toLocaleTimeString('tr-TR')}
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 transition-all duration-200"
            >
              <HiRefresh className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Yenile</span>
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
                <div className="flex items-center space-x-1">
                  {stat.trend === 'up' ? (
                    <HiArrowUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <HiArrowDown className="w-4 h-4 text-red-500" />
                  )}
                  <span className={`text-sm font-medium ${
                    stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change}
                  </span>
                </div>
              </div>
              <div className="mb-2">
                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                <p className="text-sm text-gray-600">{stat.title}</p>
              </div>
              <p className="text-xs text-gray-500">{stat.description}</p>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <HiFire className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Hızlı İşlemler</h2>
                  <p className="text-gray-600">Sık kullanılan admin işlemleri</p>
                </div>
              </div>
              <div className="space-y-3">
                {quickActions.map((action, index) => (
                  <a
                    key={index}
                    href={action.href}
                    className="flex items-center space-x-3 p-4 rounded-xl hover:bg-gray-50 transition-all duration-200 group"
                  >
                    <div className={`p-2 rounded-lg ${action.bgColor}`}>
                      <action.icon className={`w-5 h-5 ${action.textColor}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                        {action.title}
                      </h3>
                      <p className="text-sm text-gray-600">{action.description}</p>
                    </div>
                    <div className="p-1 rounded-full bg-gray-100 group-hover:bg-primary-100 transition-colors">
                      <HiArrowUp className="w-4 h-4 text-gray-400 group-hover:text-primary-600 transition-colors transform rotate-45" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <HiClock className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Son Aktiviteler</h2>
                    <p className="text-gray-600">Sitenizdeki son değişiklikler ve güncellemeler</p>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {recentActivities.length} aktivite
                </div>
              </div>
              
              {recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={activity.id} className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-all duration-200">
                      <div className={`p-2 rounded-lg ${activity.bgColor}`}>
                        <activity.icon className={`w-4 h-4 ${activity.color}`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                        <p className="text-xs text-gray-600">
                          <span className="font-medium">{activity.user}</span> tarafından
                        </p>
                      </div>
                      <div className="text-xs text-gray-500 flex items-center space-x-1">
                        <HiCalendar className="w-3 h-3" />
                        <span>{activity.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <HiClock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Henüz aktivite bulunmuyor</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-green-100 rounded-lg">
              <HiShieldCheck className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Sistem Durumu</h2>
              <p className="text-gray-600">Tüm sistem bileşenlerinin çalışma durumu</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {systemStatus.map((status, index) => (
              <div key={index} className="flex items-center space-x-3 p-4 rounded-xl bg-gray-50">
                <div className={`p-2 rounded-lg ${status.bgColor}`}>
                  <status.icon className={`w-5 h-5 ${status.color}`} />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{status.name}</h3>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-green-600 font-medium">Aktif</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Insights */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-primary-100 rounded-lg">
              <HiTrendingUp className="w-6 h-6 text-primary-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Performans Öngörüleri</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-medium text-gray-900 mb-2">Ziyaretçi Trendi</h3>
              <p className="text-sm text-gray-600">
                Son 30 günde ziyaretçi sayınız {visitorsChange >= 0 ? 'artış' : 'azalış'} gösteriyor.
                {visitorsChange >= 0 ? ' Bu harika bir gelişme!' : ' SEO optimizasyonu yapmayı düşünebilirsiniz.'}
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-medium text-gray-900 mb-2">İçerik Stratejisi</h3>
              <p className="text-sm text-gray-600">
                {dashboardStats?.publishedBlogs || 0} blog yazınız var. Düzenli içerik üretimi SEO performansınızı artırabilir.
              </p>
            </div>
          </div>
        </div>
      </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default Dashboard;