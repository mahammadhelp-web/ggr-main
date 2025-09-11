import { useState, useEffect } from 'react';

interface SEOSettingsData {
  pageTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robots: string;
}

interface UseSEOSettingsReturn {
  seoSettings: SEOSettingsData | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  saveSettings: (settings: SEOSettingsData) => Promise<boolean>;
  resetSettings: () => Promise<void>;
  updateField: (field: keyof SEOSettingsData, value: string | string[]) => void;
}

export const useSEOSettings = (): UseSEOSettingsReturn => {
  const [seoSettings, setSeoSettings] = useState<SEOSettingsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch SEO settings on component mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch('/api/admin/seo-settings');
      const result = await response.json();
      
      if (result.success) {
        setSeoSettings(result.data);
      } else {
        setError(result.message || 'SEO parametreleri yüklenemedi');
      }
    } catch (err) {
      setError('Ağ hatası oluştu');
      console.error('Error fetching SEO settings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const saveSettings = async (settings: SEOSettingsData): Promise<boolean> => {
    try {
      setIsSaving(true);
      setError(null);
      
      const response = await fetch('/api/admin/seo-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setSeoSettings(result.data);
        return true;
      } else {
        setError(result.message || 'SEO parametreleri kaydedilemedi');
        return false;
      }
    } catch (err) {
      setError('Ağ hatası oluştu');
      console.error('Error saving SEO settings:', err);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const resetSettings = async () => {
    await fetchSettings();
  };

  const updateField = (field: keyof SEOSettingsData, value: string | string[]) => {
    if (seoSettings) {
      setSeoSettings(prev => ({
        ...prev!,
        [field]: value
      }));
    }
  };

  return {
    seoSettings,
    isLoading,
    isSaving,
    error,
    saveSettings,
    resetSettings,
    updateField,
  };
};
