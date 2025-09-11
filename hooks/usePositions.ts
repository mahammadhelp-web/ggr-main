import { useState, useEffect, useCallback, useRef } from 'react';
import { IPosition } from '../models/Position';
import { api } from '../utils/api';

export type { IPosition } from '../models/Position';

export interface CreatePositionData {
  name: string;
  order?: number;
  description?: string;
  isActive?: boolean;
  isVisible?: boolean;
}

export interface UpdatePositionData extends CreatePositionData {
  _id: string;
}

export const usePositions = () => {
  const [positions, setPositions] = useState<IPosition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  const fetchPositions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get('/admin/positions');
      
      if (isMounted.current) {
        setPositions(data || []); // Ensure we always set an array
      }
    } catch (err) {
      if (isMounted.current) {
        setError(err instanceof Error ? err.message : 'Failed to fetch positions');
        // Set empty array on error to prevent infinite loading
        setPositions([]);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []);

  const createPosition = useCallback(async (positionData: CreatePositionData): Promise<IPosition | null> => {
    setLoading(true);
    setError(null);
    try {
      const newPosition = await api.post('/admin/positions', positionData);
      setPositions(prev => [...prev, newPosition]);
      return newPosition;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create position');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePosition = useCallback(async (positionData: UpdatePositionData): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const updatedPosition = await api.put(`/admin/positions/${positionData._id}`, positionData);
      setPositions(prev => prev.map(pos => 
        pos._id as string === positionData._id ? updatedPosition : pos
      ));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update position');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePosition = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/admin/positions/${id}`);
      setPositions(prev => prev.filter(pos => pos._id as string !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete position');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const togglePositionStatus = useCallback(async (id: string, field: 'isActive' | 'isVisible'): Promise<boolean> => {
    const position = positions.find(pos => pos._id as string === id);
    if (!position) return false;

    const newValue = !position[field];
    return await updatePosition({
      _id: id,
      name: position.name,
      order: position.order,
      description: position.description,
      isActive: field === 'isActive' ? newValue : position.isActive,
      isVisible: field === 'isVisible' ? newValue : position.isVisible
    });
  }, [positions, updatePosition]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Auto-fetch positions on mount
  useEffect(() => {
    fetchPositions();
    
    return () => {
      isMounted.current = false;
    };
  }, []); // fetchPositions is already memoized with useCallback

  return {
    positions,
    loading,
    error,
    fetchPositions,
    createPosition,
    updatePosition,
    deletePosition,
    togglePositionStatus,
    clearError
  };
};
