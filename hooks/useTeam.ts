import { useState, useEffect, useCallback, useRef } from 'react';

export interface TeamMember {
  _id: string;
  name: string;
  position: string | { _id: string; name: string };
  bio: string;
  image: string;
  email?: string;
  phone?: string;
  socialMedia?: {
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTeamMemberData {
  name: string;
  position: string;
  bio: string;
  image: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  order: number;
  isActive: boolean;
}

export interface UpdateTeamMemberData extends Partial<CreateTeamMemberData> {
  _id: string;
}

export const useTeam = () => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const isMounted = useRef(true);

  // Fetch all team members
  const fetchTeamMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/team');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (isMounted.current) {
        setTeamMembers(data || []); // Ensure we always set an array
      }
    } catch (err) {
      if (isMounted.current) {
        setError(err instanceof Error ? err.message : 'Komanda üzvləri yüklənərkən xəta baş verdi');
        // Set empty array on error to prevent infinite loading
        setTeamMembers([]);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
        setInitialLoading(false);
      }
    }
  }, []);

  // Create new team member
  const createTeamMember = useCallback(async (memberData: CreateTeamMemberData): Promise<TeamMember | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/team', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...memberData,
          socialMedia: {
            linkedin: memberData.linkedin,
            twitter: memberData.twitter,
            instagram: memberData.instagram,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const newMember = await response.json();
      setTeamMembers(prev => [...prev, newMember]);
      return newMember;
    } catch (err) {
      console.error('Error creating team member:', err);
      setError(err instanceof Error ? err.message : 'Yeni komanda üzvü əlavə edilərkən xəta baş verdi');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update team member
  const updateTeamMember = useCallback(async (memberData: UpdateTeamMemberData): Promise<TeamMember | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/team/${memberData._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...memberData,
          socialMedia: {
            linkedin: memberData.linkedin,
            twitter: memberData.twitter,
            instagram: memberData.instagram,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const updatedMember = await response.json();
      setTeamMembers(prev => prev.map(member => 
        member._id === memberData._id ? updatedMember : member
      ));
      return updatedMember;
    } catch (err) {
      console.error('Error updating team member:', err);
      setError(err instanceof Error ? err.message : 'Komanda üzvü yenilənərkən xəta baş verdi');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete team member (soft delete by setting isActive to false)
  const deleteTeamMember = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/team/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      setTeamMembers(prev => prev.filter(member => member._id !== id));
      return true;
    } catch (err) {
      console.error('Error deleting team member:', err);
      setError(err instanceof Error ? err.message : 'Komanda üzvü silinərkən xəta baş verdi');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // Toggle active status
  const toggleActiveStatus = useCallback(async (id: string): Promise<boolean> => {
    const member = teamMembers.find(m => m._id === id);
    if (!member) return false;

    const success = await updateTeamMember({
      _id: id,
      isActive: !member.isActive,
    });

    return success !== null;
  }, [teamMembers, updateTeamMember]);

  // Update order
  const updateOrder = useCallback(async (id: string, newOrder: number): Promise<boolean> => {
    const success = await updateTeamMember({
      _id: id,
      order: newOrder,
    });

    return success !== null;
  }, [updateTeamMember]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Load team members on mount
  useEffect(() => {
    fetchTeamMembers();
    
    return () => {
      isMounted.current = false;
    };
  }, []); // fetchTeamMembers is already memoized with useCallback

  return {
    teamMembers,
    loading,
    initialLoading,
    error,
    fetchTeamMembers,
    createTeamMember,
    updateTeamMember,
    deleteTeamMember,
    toggleActiveStatus,
    updateOrder,
    clearError,
  };
};
