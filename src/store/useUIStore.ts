// ============================================
// UI Store — Zustand
// ============================================

import { create } from 'zustand';

interface UIState {
  // Modal states
  isSettingsOpen: boolean;
  isJoinModalOpen: boolean;
  isConfirmExitOpen: boolean;

  // Toast / notifications
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;

  // Actions
  openSettings: () => void;
  closeSettings: () => void;
  openJoinModal: () => void;
  closeJoinModal: () => void;
  openConfirmExit: () => void;
  closeConfirmExit: () => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSettingsOpen: false,
  isJoinModalOpen: false,
  isConfirmExitOpen: false,
  toast: null,

  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),
  openJoinModal: () => set({ isJoinModalOpen: true }),
  closeJoinModal: () => set({ isJoinModalOpen: false }),
  openConfirmExit: () => set({ isConfirmExitOpen: true }),
  closeConfirmExit: () => set({ isConfirmExitOpen: false }),

  showToast: (message, type = 'info') => {
    set({ toast: { message, type } });
    // Auto-clear after 3 seconds
    setTimeout(() => set({ toast: null }), 3000);
  },

  clearToast: () => set({ toast: null }),
}));
