import React, { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { TitleBar } from '../components/layout/TitleBar'
import { Toolbar } from '../components/layout/Toolbar'
import { StatusBar } from '../components/layout/StatusBar'
import { TemplatePicker } from '../components/templates/TemplatePicker'
import { PreviewArea } from '../components/preview/PreviewArea'
import { RightPanel } from '../components/customize/RightPanel'
import { DataImporter } from '../components/import/DataImporter'
import { SettingsDialog } from '../components/settings/SettingsDialog'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'
import { useAppStore } from '../store/useAppStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { useTemplateStore } from '../store/useTemplateStore'
import { useCustomizationStore } from '../store/useCustomizationStore'
import { motion, AnimatePresence } from 'framer-motion'

// Sync customization dimensions when template changes
function useTemplateSyncEffect() {
  const { selectedTemplate } = useTemplateStore()
  const { update } = useCustomizationStore()

  useEffect(() => {
    if (!selectedTemplate) return
    update({
      widthMm:         selectedTemplate.widthMm,
      heightMm:        selectedTemplate.heightMm,
      backgroundColor: selectedTemplate.backgroundColor,
      borderColor:     selectedTemplate.border.color,
      borderWidth:     selectedTemplate.border.width,
      borderStyle:     selectedTemplate.border.style as any,
      borderRadius:    selectedTemplate.border.radius ?? 0,
      showInnerBorder: !!selectedTemplate.innerBorder,
      innerBorderColor: selectedTemplate.innerBorder?.color ?? '#64b5f6',
      showDivider:      false,
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTemplate?.id])
}

// Register menu events from native Electron menu
function useMenuEvents() {
  const { openImport, openSettings } = useAppStore()
  useEffect(() => {
    if (!window.api?.onMenu) return
    const handlers: Record<string, () => void> = {
      'menu:import': openImport,
      'menu:open':   () => {},
      'menu:save':   () => {},
      'menu:about':  () => {},
    }
    Object.entries(handlers).forEach(([ch, fn]) => window.api.onMenu(ch, fn))
    return () => Object.entries(handlers).forEach(([ch, fn]) => window.api.offMenu(ch, fn))
  }, [openImport, openSettings])
}

export function App() {
  useKeyboardShortcuts()
  useMenuEvents()
  useTemplateSyncEffect()

  const { isSidebarCollapsed, isRightPanelCollapsed } = useAppStore()
  const { sidebarWidth, rightPanelWidth } = useSettingsStore()

  return (
    <div className="flex flex-col h-screen bg-[#0d0f14] overflow-hidden">
      <TitleBar />
      <Toolbar />

      {/* Three-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Template Picker */}
        <AnimatePresence initial={false}>
          {!isSidebarCollapsed && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: sidebarWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.15, ease: 'easeInOut' }}
              className="flex-shrink-0 border-r border-[#21262d] overflow-hidden"
              style={{ width: sidebarWidth }}
            >
              <TemplatePicker />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center: Preview Area */}
        <div className="flex-1 overflow-hidden min-w-0 bg-[#0d0f14]">
          <PreviewArea />
        </div>

        {/* Right: Customize + Export panel */}
        <AnimatePresence initial={false}>
          {!isRightPanelCollapsed && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: rightPanelWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.15, ease: 'easeInOut' }}
              className="flex-shrink-0 border-l border-[#21262d] overflow-hidden"
              style={{ width: rightPanelWidth }}
            >
              <RightPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <StatusBar />

      {/* Modals */}
      <DataImporter />
      <SettingsDialog />

      {/* Toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1c2128',
            color: '#e6edf3',
            border: '1px solid #30363d',
            borderRadius: '6px',
            fontSize: '13px',
            fontFamily: 'Inter, system-ui, sans-serif',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
          },
          success: { iconTheme: { primary: '#3fb950', secondary: '#1c2128' } },
          error:   { iconTheme: { primary: '#f85149', secondary: '#1c2128' } },
        }}
      />
    </div>
  )
}
