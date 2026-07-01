import { create } from 'zustand'

export type ActiveView = 'main' | 'settings' | 'about' | 'logs'
export type ImportMode = 'paste' | 'file' | 'none'

interface AppState {
  activeView: ActiveView
  importMode: ImportMode
  isImportOpen: boolean
  isSettingsOpen: boolean
  isAboutOpen: boolean
  isSidebarCollapsed: boolean
  isRightPanelCollapsed: boolean
  isLoading: boolean
  loadingMessage: string
  notification: { type: 'success' | 'error' | 'info' | 'warning'; message: string } | null

  // Actions
  setView: (view: ActiveView) => void
  setImportMode: (mode: ImportMode) => void
  openImport: () => void
  closeImport: () => void
  openSettings: () => void
  closeSettings: () => void
  openAbout: () => void
  closeAbout: () => void
  toggleSidebar: () => void
  toggleRightPanel: () => void
  setLoading: (loading: boolean, message?: string) => void
  notify: (type: AppState['notification'] extends null ? never : NonNullable<AppState['notification']>['type'], message: string) => void
  clearNotification: () => void
}

export const useAppStore = create<AppState>((set) => ({
  activeView: 'main',
  importMode: 'none',
  isImportOpen: false,
  isSettingsOpen: false,
  isAboutOpen: false,
  isSidebarCollapsed: false,
  isRightPanelCollapsed: false,
  isLoading: false,
  loadingMessage: '',
  notification: null,

  setView: (activeView) => set({ activeView }),
  setImportMode: (importMode) => set({ importMode }),
  openImport: () => set({ isImportOpen: true }),
  closeImport: () => set({ isImportOpen: false, importMode: 'none' }),
  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),
  openAbout: () => set({ isAboutOpen: true }),
  closeAbout: () => set({ isAboutOpen: false }),
  toggleSidebar: () => set(s => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),
  toggleRightPanel: () => set(s => ({ isRightPanelCollapsed: !s.isRightPanelCollapsed })),
  setLoading: (isLoading, loadingMessage = '') => set({ isLoading, loadingMessage }),
  notify: (type, message) => set({ notification: { type, message } }),
  clearNotification: () => set({ notification: null }),
}))
