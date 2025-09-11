import React from 'react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { motion } from 'framer-motion';

const CacheStatus: React.FC = () => {
  const { 
    settings, 
    loading, 
    isBackgroundUpdate, 
    lastUpdated, 
    refreshSettings, 
    forceRefresh 
  } = useSiteSettings();

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getCacheAge = () => {
    if (!lastUpdated) return 'N/A';
    const age = Date.now() - lastUpdated;
    const minutes = Math.floor(age / 60000);
    const seconds = Math.floor((age % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getCacheStatus = () => {
    if (!lastUpdated) return 'Cache yoxdur';
    const age = Date.now() - lastUpdated;
    if (age < 2 * 60 * 1000) return 'Təzə (2 dəq-dən az)';
    if (age < 5 * 60 * 1000) return 'Normal (5 dəq-dən az)';
    return 'Köhnə (5 dəq-dən çox)';
  };

  const getStatusColor = () => {
    if (!lastUpdated) return 'text-gray-500';
    const age = Date.now() - lastUpdated;
    if (age < 2 * 60 * 1000) return 'text-green-600';
    if (age < 5 * 60 * 1000) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <motion.div 
      className="fixed top-4 left-4 z-50 bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-sm"
      initial={{ opacity: 0, x: -100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900">Cache Status</h3>
        <div className="flex space-x-2">
          <button
            onClick={refreshSettings}
            disabled={loading}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            Yenilə
          </button>
          <button
            onClick={forceRefresh}
            disabled={loading}
            className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
          >
            Force
          </button>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-gray-600">Status:</span>
          <span className={`font-medium ${getStatusColor()}`}>
            {getCacheStatus()}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Cache Age:</span>
          <span className="font-medium text-gray-900">{getCacheAge()}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Last Updated:</span>
          <span className="font-medium text-gray-900">
            {lastUpdated ? formatTime(lastUpdated) : 'N/A'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Loading:</span>
          <span className={`font-medium ${loading ? 'text-blue-600' : 'text-green-600'}`}>
            {loading ? 'Bəli' : 'Xeyr'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Background:</span>
          <span className={`font-medium ${isBackgroundUpdate ? 'text-blue-600' : 'text-gray-600'}`}>
            {isBackgroundUpdate ? 'Aktiv' : 'Deaktiv'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Data:</span>
          <span className="font-medium text-gray-900">
            {settings ? 'Mövcud' : 'Yoxdur'}
          </span>
        </div>
      </div>

      {/* Background Update Indicator */}
      {isBackgroundUpdate && (
        <motion.div 
          className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
            <span className="text-xs text-blue-800">Arxa planda yenilənir...</span>
          </div>
        </motion.div>
      )}

      {/* Cache Info */}
      <div className="mt-3 pt-3 border-t border-gray-200">
        <div className="text-xs text-gray-500 space-y-1">
          <div>• Cache müddəti: 5 dəqiqə</div>
          <div>• Arxa plan yeniləməsi: 2 dəqiqə</div>
          <div>• Avtomatik yeniləmə: 10 dəqiqə</div>
        </div>
      </div>
    </motion.div>
  );
};

export default CacheStatus;
