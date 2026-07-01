import { useEffect, useCallback } from 'react'
import { useAppStore } from '../store/useAppStore'
import { useLabelStore } from '../store/useLabelStore'

interface ShortcutMap {
  key: string
  ctrl?: boolean
  shift?: boolean
  alt?: boolean
  action: () => void
}

export function useKeyboardShortcuts(): void {
  const { openImport, openSettings, toggleSidebar, toggleRightPanel } = useAppStore()
  const { selectAll, deselectAll, removeSelected, clearAll } = useLabelStore()

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey
      const shift = e.shiftKey

      // Don't intercept when typing in inputs/textareas
      const tag = (e.target as HTMLElement).tagName.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return

      const shortcuts: ShortcutMap[] = [
        { key: 'i', ctrl: true, action: openImport },
        { key: ',', ctrl: true, action: openSettings },
        { key: 'a', ctrl: true, action: () => { e.preventDefault(); selectAll() } },
        { key: 'd', ctrl: true, action: () => { e.preventDefault(); deselectAll() } },
        { key: 'Delete', action: removeSelected },
        { key: 'b', ctrl: true, action: toggleSidebar },
        { key: 'j', ctrl: true, action: toggleRightPanel },
      ]

      for (const shortcut of shortcuts) {
        if (
          e.key === shortcut.key &&
          (!shortcut.ctrl || ctrl) &&
          (!shortcut.shift || shift) &&
          (!shortcut.alt || e.altKey)
        ) {
          shortcut.action()
          return
        }
      }
    },
    [openImport, openSettings, selectAll, deselectAll, removeSelected, toggleSidebar, toggleRightPanel]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}
