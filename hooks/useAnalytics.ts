import { useState, useEffect } from 'react';

interface AnalyticsData {
  visitorStats: Array<{
    _id: string;
    pageViews: number;
    uniqueVisitors: number;
    date: string;
  }>;
  pageStats: Array<{
    page: string;
    pageViews: number;
    uniqueVisitors: number;
  }>;
  deviceStats: Array<{
    device: string;
    count: number;
    percentage: number;
  }>;
  referrerStats: Array<{
    referrer: string;
    count: number;
    percentage: number;
  }>;
  hourlyStats: Array<{
    hour: number;
    pageViews: number;
    uniqueVisitors: number;
  }>;
  totalStats: {
    totalPageViews: number;
    totalUniqueVisitors: number;
    averagePageViewsPerDay: number;
    averageUniqueVisitorsPerDay: number;
    bounceRate: number;
    averageSessionDuration: number;
  };
  percentageChanges: {
    pageViews: number;
    uniqueVisitors: number;
    sessionDuration: number;
    bounceRate: number;
  };
}

export const useAnalytics = (days: string = '7') => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // API expects `range` query param
      const response = await fetch(`/api/admin/analytics?range=${days}`);
      if (!response.ok) {
        throw new Error('Failed to fetch analytics data');
      }
      
      const analyticsData = await response.json();
      setData(analyticsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while fetching analytics data');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [days]);

  const refresh = () => {
    fetchAnalytics();
  };

  return {
    data,
    loading,
    error,
    refresh,
    refetch: fetchAnalytics
  };
};
