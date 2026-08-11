'use client';

import React, { useState } from 'react';
import { 
  HiHome, 
  HiCog, 
  HiUsers, 
  HiDocumentText, 
  HiChartBar,
  HiSortAscending,
  HiX,
  HiMenu,
  HiLogout,
  HiUserGroup,
  HiMail,
  HiBell
} from 'react-icons/hi';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAdmin } from '../../contexts/AdminContext';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentPage?: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, currentPage }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const { user, logout } = useAdmin();

  const navigationItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: HiHome },
    { name: 'SEO', href: '/admin/seo', icon: HiDocumentText },
    { name: 'Site Parametreleri', href: '/admin/settings', icon: HiCog },
    { name: 'Takım', href: '/admin/team', icon: HiUsers },
    { name: 'Formlar', href: '/admin/forms', icon: HiDocumentText },
    { name: 'Kullanıcılar', href: '/admin/users', icon: HiUserGroup },
    { name: 'Newsletter', href: '/admin/newsletter', icon: HiMail },
    { name: 'Bildirimler', href: '/admin/notifications', icon: HiBell },
    { name: 'Analitik', href: '/admin/analytics', icon: HiChartBar },
    { name: 'Dizayn Sistemi', href: '/admin/design-system', icon: HiSortAscending },
  ];

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  const handleNavigation = (href: string) => {
    setSidebarOpen(false);
    router.push(href);
  };

  // Get current page from router if not provided
  const currentPagePath = currentPage || router.pathname;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12  rounded-xl flex items-center justify-center ">
              <span className="bg-gradient-to-r from-[#397FF3] to-[#102A7A] bg-clip-text text-transparent font-black text-2xl">GGR</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Admin Panel</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <HiX className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <nav className="mt-8 px-4">
          <div className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPagePath === item.href;
              
              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-500'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary-600' : 'text-gray-500'}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 px-4 py-3 w-full text-left text-gray-700 hover:bg-gray-50 hover:text-red-600 rounded-xl font-medium transition-all duration-200"
            >
              <HiLogout className="w-5 h-5 text-gray-500" />
              <span>Çıkış</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <HiMenu className="w-5 h-5 text-gray-600" />
            </button>
            
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3">
                {/* <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">A</span>
                </div> */}
                <div className="text-sm">
                  <p className="font-medium text-gray-900">{user?.name || 'Admin'}</p>
                  <p className="text-gray-500">{user?.email || 'admin@example.com'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
