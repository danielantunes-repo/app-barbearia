'use client';

import { create } from 'zustand';
import type { ThemePreference } from '@dap-barber/shared-types';

interface UIState {
  theme: ThemePreference;
  sidebarOpen: boolean;
  setTheme: (theme: ThemePreference) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'DAY',
  sidebarOpen: true,
  setTheme: (theme) => set({ theme }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
