// ============================================
// Auth Store — Zustand
// ============================================

import { create } from 'zustand';
import type { User } from 'firebase/auth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAnonymous: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isAnonymous: false,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
      isAnonymous: user?.isAnonymous ?? false,
      isLoading: false,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  reset: () =>
    set({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      isAnonymous: false,
    }),
}));
