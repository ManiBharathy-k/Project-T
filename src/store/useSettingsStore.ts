import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type PanelView = 'templates' | 'import' | 'export' | 'settings' | 'logs'
export type ThemeMode = 'dark' | 'light'

interface SettingsState {
  // Appearance
  theme: ThemeMode
  sidebarWidth: number
  rightPanelWidth: number
  previewZoom: number        // 0.5–2.0
  compactMode: boolean

  // Export defaults
  defaultDpi: 300 | 600
  defaultFormat: 'png' | 'jpg' | 'pdf' | 'zip'
  defaultOutputDir: string
  defaultLogoPath: string

  // Behavior
  autoPreview: boolean       // Generate low-res preview automatically
  confirmOnClear: boolean
  openFolderAfterExport: boolean
  showExportLogs: boolean

  // App
  appVersion: string
  lastOpenedProjectPath: string

  // Actions
  update: (patch: Partial<Omit<SettingsState, 'update' | 'reset'>>) => void
  reset: () => void
}

const DEFAULTS = {
  theme: 'dark' as const,
  sidebarWidth: 260,
  rightPanelWidth: 300,
  previewZoom: 1.0,
  compactMode: false,
  defaultDpi: 300 as const,
  defaultFormat: 'png' as const,
  defaultOutputDir: '',
  defaultLogoPath: '',
  autoPreview: true,
  confirmOnClear: true,
  openFolderAfterExport: true,
  showExportLogs: true,
  appVersion: '1.0.0',
  lastOpenedProjectPath: '',
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      update: (patch) => set(s => ({ ...s, ...patch })),
      reset: () => set(DEFAULTS),
    }),
    {
      name: 'ilg-settings',
      partialize: (s) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { update, reset, ...rest } = s
        return rest
      },
    }
  )
)
