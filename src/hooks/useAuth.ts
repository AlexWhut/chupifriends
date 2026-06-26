// ============================================
// useAuth Hook — Firebase Authentication
// ============================================

import { useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useGameStore } from '../store/useGameStore';
import {
  getCurrentUser,
  updateCurrentUserDisplayName,
  onAuthStateChanged,
  signInAnonymously,
  signInWithGoogle,
  signOut,
} from '../services/firebase/auth';

/**
 * Hook that manages Firebase authentication state
 * Automatically listens to auth state changes on mount
 */
export function useAuth() {
  const { user, isLoading, isAuthenticated, isAnonymous, setUser, setLoading } =
    useAuthStore();

  // Listen to auth state changes
  useEffect(() => {
    let resolved = false;
    if (!useAuthStore.getState().user) {
      setLoading(true);
    }

    const unsubscribe = onAuthStateChanged((user) => {
      resolved = true;
      setUser(user);
    });

    const fallbackTimer = window.setTimeout(() => {
      if (!resolved) {
        console.warn('Firebase auth state timed out. Falling back to current user snapshot.');
        setUser(getCurrentUser());
      }
    }, 4000);

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, [setUser, setLoading]);

  // Actions
  const loginAnonymous = useCallback(async (displayName?: string) => {
    try {
      setLoading(true);
      const user = await signInAnonymously(displayName);
      setUser(user);
    } catch (error) {
      console.error('Anonymous login failed:', error);
      setLoading(false);
      throw error;
    }
  }, [setLoading, setUser]);

  const loginWithGoogle = useCallback(async () => {
    try {
      setLoading(true);
      const user = await signInWithGoogle();
      setUser(user);
    } catch (error) {
      console.error('Google login failed:', error);
      setLoading(false);
      throw error;
    }
  }, [setLoading, setUser]);

  const logout = useCallback(async () => {
    try {
      useGameStore.getState().reset();
      await signOut();
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  }, [setUser]);

  const updateDisplayName = useCallback(
    async (displayName: string) => {
      const user = await updateCurrentUserDisplayName(displayName);
      if (user) {
        setUser({ ...user, displayName } as typeof user);
      }
      return user;
    },
    [setUser]
  );

  return {
    user,
    isLoading,
    isAuthenticated,
    isAnonymous,
    loginAnonymous,
    loginWithGoogle,
    updateDisplayName,
    logout,
  };
}
