import React from 'react'
import {
  FilePlus, FolderOpen, Save, Upload, Download, ChevronDown,
  Settings, Layers, Trash2, RotateCcw, ZoomIn, ZoomOut
} from 'lucide-react'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { useLabelStore } from '../../store/useLabelStore'
import { useExportStore } from '../../store/useExportStore'
import { useExport } from '../../hooks/useExport'
import { useSettingsStore } from '../../store/useSettingsStore'
import toast from 'react-hot-toast'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'

export function Toolbar() {
  const { openImport, openSettings, setLoading } = useAppStore()
  const { clearAll, totalCount, selectedCount } = useLabelStore()
  const { isExporting } = useExportStore()
  const { startExport, cancelExport } = useExport()
  const { update: updateSettings, previewZoom } = useSettingsStore()

  const handleNew = () => {
    if (totalCount > 0) {
      const confirmed = window.confirm('Start a new project? This will clear all current labels.')
      if (!confirmed) return
    }
    clearAll()
    toast.success('New project started')
  }

  const handleExportPng  = () => startExport({ format: 'png' })
  const handleExportPdf  = () => startExport({ format: 'pdf' })
  const handleExportZip  = () => startExport({ format: 'zip' })
  const handleExportJpg  = () => startExport({ format: 'jpg' })

  const zoomIn  = () => updateSettings({ previewZoom: Math.min(previewZoom + 0.15, 2.0) })
  const zoomOut = () => updateSettings({ previewZoom: Math.max(previewZoom - 0.15, 0.4) })
  const zoomReset = () => updateSettings({ previewZoom: 1.0 })

  return (
    <div className="flex items-center h-12 px-3 gap-1 bg-[#161b22] border-b border-[#21262d] flex-shrink-0">
      {/* File actions */}
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" leftIcon={<FilePlus size={13} />} onClick={handleNew} title="New Project (Ctrl+N)" id="btn-new">
          New
        </Button>
        <Button variant="ghost" size="sm" leftIcon={<FolderOpen size={13} />} title="Open Project (Ctrl+O)" id="btn-open">
          Open
        </Button>
        <Button variant="ghost" size="sm" leftIcon={<Save size={13} />} title="Save Project (Ctrl+S)" id="btn-save">
          Save
        </Button>
      </div>

      <div className="w-px h-6 bg-[#21262d] mx-1" />

      {/* Import */}
      <Button variant="secondary" size="sm" leftIcon={<Upload size={13} />} onClick={openImport} id="btn-import" title="Import Data (Ctrl+I)">
        Import Data
      </Button>

      <div className="w-px h-6 bg-[#21262d] mx-1" />

      {/* Export */}
      {isExporting ? (
        <Button variant="danger" size="sm" onClick={cancelExport} id="btn-cancel-export">
          Cancel Export
        </Button>
      ) : (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="accent" size="sm" rightIcon={<ChevronDown size={12} />} id="btn-export" disabled={totalCount === 0}>
              <Download size={13} />
              Export
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="min-w-[180px] bg-[#1c2128] border border-[#30363d] rounded-md shadow-xl p-1 z-50 animate-fade-in"
              sideOffset={4}
            >
              <DropdownMenuItem onClick={handleExportPng} label="Export PNG" hint="Individual files" kbd="Ctrl+E" />
              <DropdownMenuItem onClick={handleExportJpg} label="Export JPG" hint="Compressed images" />
              <DropdownMenuItem onClick={handleExportPdf} label="Export PDF" hint="Multi-page sheet" />
              <DropdownMenu.Separator className="h-px bg-[#21262d] my-1" />
              <DropdownMenuItem onClick={handleExportZip} label="Export ZIP" hint="All PNGs bundled" kbd="Ctrl+⇧+E" />
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      )}

      {/* Label count indicator */}
      {totalCount > 0 && (
        <div className="flex items-center gap-1.5 ml-2 text-xs text-[#6e7681] font-mono">
          <span className="text-[#e6edf3] font-semibold">{totalCount}</span>
          <span>label{totalCount !== 1 ? 's' : ''}</span>
          {selectedCount > 0 && (
            <span className="text-[#f0a500]">({selectedCount} selected)</span>
          )}
        </div>
      )}

      <div className="flex-1" />

      {/* Zoom Controls */}
      <div className="flex items-center gap-0.5">
        <Button variant="ghost" size="xs" onClick={zoomOut} title="Zoom Out"><ZoomOut size={12} /></Button>
        <button
          onClick={zoomReset}
          className="text-[10px] font-mono text-[#6e7681] hover:text-[#e6edf3] w-10 text-center transition-colors"
          title="Reset Zoom"
        >
          {Math.round(previewZoom * 100)}%
        </button>
        <Button variant="ghost" size="xs" onClick={zoomIn} title="Zoom In"><ZoomIn size={12} /></Button>
      </div>

      <div className="w-px h-6 bg-[#21262d] mx-1" />

      {/* Selected actions */}
      {selectedCount > 0 && (
        <>
          <Button variant="ghost" size="sm" leftIcon={<Trash2 size={12} />}
            onClick={() => useLabelStore.getState().removeSelected()}
            className="text-[#f85149] hover:text-[#f85149] hover:bg-[#3d1f1f]"
            id="btn-remove-selected">
            Remove {selectedCount}
          </Button>
          <div className="w-px h-6 bg-[#21262d] mx-1" />
        </>
      )}

      {/* Settings */}
      <Button variant="ghost" size="sm" onClick={openSettings} title="Settings (Ctrl+,)" id="btn-settings">
        <Settings size={14} />
      </Button>
    </div>
  )
}

function DropdownMenuItem({ onClick, label, hint, kbd }: { onClick: () => void; label: string; hint?: string; kbd?: string }) {
  return (
    <DropdownMenu.Item
      onClick={onClick}
      className="flex items-center justify-between px-2 py-1.5 rounded text-sm text-[#e6edf3] hover:bg-[#30363d] cursor-pointer outline-none gap-4 transition-colors"
    >
      <span>{label}</span>
      <div className="flex items-center gap-2">
        {hint && <span className="text-[10px] text-[#6e7681]">{hint}</span>}
        {kbd && <span className="text-[10px] font-mono text-[#8b949e] bg-[#21262d] px-1 rounded">{kbd}</span>}
      </div>
    </DropdownMenu.Item>
  )
}
