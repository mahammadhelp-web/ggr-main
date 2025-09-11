import { useState, useEffect, useCallback } from 'react';

interface PublicSiteSettings {
  siteName: string;
  siteDescription: string;
  logo?: string;
  favicon?: string;
  contactEmail: string;
  contactPhone?: string;
  address?: string;
  socialMedia: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };
  maintenance: {
    isMaintenanceMode: boolean;
    maintenanceMessage: string;
  };
}

export const useSiteSettings = () => {
  const [settings, setSettings] = useState<PublicSiteSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number>(0);
  const [isBackgroundUpdate, setIsBackgroundUpdate] = useState(false);

  // Cache duration: 5 minutes
  const CACHE_DURATION = 5 * 60 * 1000;

  // Check if cache is still valid
  const isCacheValid = useCallback(() => {
    return settings && (Date.now() - lastUpdated) < CACHE_DURATION;
  }, [settings, lastUpdated]);

  // Fetch settings from API
  const fetchSettings = useCallback(async (isBackground = false) => {
    try {
      if (isBackground) {
        setIsBackgroundUpdate(true);
      } else if (!isCacheValid()) {
        setLoading(true);
      }
      
      setError(null);
      
      const response = await fetch('/api/site-settings');
      const result = await response.json();

      if (result.success) {
        setSettings(result.data);
        setLastUpdated(Date.now());
        
        // Store in localStorage for persistence across page reloads
        localStorage.setItem('ggr-site-settings', JSON.stringify({
          data: result.data,
          timestamp: Date.now()
        }));
      } else {
        throw new Error(result.message || 'Məlumatlar yüklənə bilmədi');
      }
    } catch (err) {
      console.error('Error fetching site settings:', err);
      setError(err instanceof Error ? err.message : 'Məlumatlar yüklənərkən xəta baş verdi');
    } finally {
      setLoading(false);
      setIsBackgroundUpdate(false);
    }
  }, [isCacheValid]);

  // Load settings from cache or fetch if needed
  const loadSettings = useCallback(async () => {
    // First, try to load from localStorage
    const cached = localStorage.getItem('ggr-site-settings');
    if (cached) {
      try {
        const { data, timestamp } = JSON.parse(cached);
        const cacheAge = Date.now() - timestamp;
        
        if (cacheAge < CACHE_DURATION) {
          // Cache is still valid, use it
          setSettings(data);
          setLastUpdated(timestamp);
          setLoading(false);
          
          // Start background update if cache is older than 2 minutes
          if (cacheAge > 2 * 60 * 1000) {
            setTimeout(() => fetchSettings(true), 1000);
          }
          return;
        }
      } catch (e) {
        console.warn('Failed to parse cached settings:', e);
      }
    }

    // Cache is invalid or doesn't exist, fetch fresh data
    await fetchSettings(false);
  }, [fetchSettings]);

  // Background refresh function
  const refreshInBackground = useCallback(async () => {
    if (!isCacheValid()) {
      await fetchSettings(true);
    }
  }, [isCacheValid, fetchSettings]);

  // Initial load (once)
  useEffect(() => {
    // avoid dependency changes causing re-runs
    loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Set up periodic background refresh (every 10 minutes)
  useEffect(() => {
    const interval = setInterval(() => {
      refreshInBackground();
    }, 10 * 60 * 1000);

    return () => clearInterval(interval);
  }, [refreshInBackground]);

  // Manual refresh function
  const refreshSettings = useCallback(async () => {
    await fetchSettings(false);
  }, [fetchSettings]);

  // Force refresh (ignores cache)
  const forceRefresh = useCallback(async () => {
    localStorage.removeItem('ggr-site-settings');
    await fetchSettings(false);
  }, [fetchSettings]);

  return {
    settings,
    loading,
    error,
    isBackgroundUpdate,
    lastUpdated,
    refreshSettings,
    forceRefresh,
    refreshInBackground
  };
};
