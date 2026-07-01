import React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, Settings, Monitor, Download, FolderOpen, RotateCcw } from 'lucide-react'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { useSettingsStore } from '../../store/useSettingsStore'
import { cn } from '../../utils/cn'

export function SettingsDialog() {
  const { isSettingsOpen, closeSettings } = useAppStore()
  const { defaultDpi, defaultFormat, openFolderAfterExport, autoPreview, confirmOnClear, update, reset } = useSettingsStore()

  return (
    <Dialog.Root open={isSettingsOpen} onOpenChange={open => !open && closeSettings()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fade-in" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[520px] bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl flex flex-col animate-fade-in outline-none"
          aria-labelledby="settings-title"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#21262d]">
            <Dialog.Title id="settings-title" className="text-base font-semibold text-[#e6edf3] flex items-center gap-2">
              <Settings size={16} className="text-[#f0a500]" />
              Settings
            </Dialog.Title>
            <Dialog.Close asChild>
              <button onClick={closeSettings} className="text-[#6e7681] hover:text-[#e6edf3] transition-colors rounded p-1 hover:bg-[#21262d]">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>

          <div className="p-5 space-y-6 overflow-y-auto">
            {/* Export Settings */}
            <Section title="Export Defaults" icon={<Download size={13} className="text-[#f0a500]" />}>
              <Row label="Default DPI">
                <SegmentedControl
                  value={String(defaultDpi)}
                  options={[{ label: '300 DPI', value: '300' }, { label: '600 DPI', value: '600' }]}
                  onChange={v => update({ defaultDpi: Number(v) as 300 | 600 })}
                  id="settings-dpi"
                />
              </Row>
              <Row label="Default Format">
                <SegmentedControl
                  value={defaultFormat}
                  options={[
                    { label: 'PNG', value: 'png' },
                    { label: 'JPG', value: 'jpg' },
                    { label: 'PDF', value: 'pdf' },
                    { label: 'ZIP', value: 'zip' },
                  ]}
                  onChange={v => update({ defaultFormat: v as any })}
                  id="settings-format"
                />
              </Row>
              <Row label="Open folder after export">
                <Toggle value={openFolderAfterExport} onChange={v => update({ openFolderAfterExport: v })} id="settings-open-folder" />
              </Row>
            </Section>

            {/* Behavior */}
            <Section title="Behavior" icon={<Monitor size={13} className="text-[#f0a500]" />}>
              <Row label="Auto-generate preview on import">
                <Toggle value={autoPreview} onChange={v => update({ autoPreview: v })} id="settings-auto-preview" />
              </Row>
              <Row label="Confirm before clearing labels">
                <Toggle value={confirmOnClear} onChange={v => update({ confirmOnClear: v })} id="settings-confirm-clear" />
              </Row>
            </Section>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#21262d]">
            <Button variant="ghost" size="sm" leftIcon={<RotateCcw size={12} />} onClick={reset} id="btn-reset-settings">
              Reset Defaults
            </Button>
            <Button variant="accent" size="sm" onClick={closeSettings} id="btn-save-settings">
              Done
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3">
        {icon}
        <span className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider">{title}</span>
      </div>
      <div className="space-y-2.5">{children}</div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-[#c9d1d9]">{label}</span>
      {children}
    </div>
  )
}

function SegmentedControl({ value, options, onChange, id }: {
  value: string
  options: { label: string; value: string }[]
  onChange: (v: string) => void
  id: string
}) {
  return (
    <div id={id} className="flex bg-[#0d1117] border border-[#30363d] rounded p-0.5 gap-0.5">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            'px-2.5 py-1 rounded-sm text-xs font-medium transition-all',
            value === opt.value
              ? 'bg-[#f0a500] text-[#0d0f14]'
              : 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d]'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function Toggle({ value, onChange, id }: { value: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      id={id}
      onClick={() => onChange(!value)}
      role="switch"
      aria-checked={value}
      className={cn(
        'relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0',
        value ? 'bg-[#f0a500]' : 'bg-[#30363d]'
      )}
    >
      <span className={cn(
        'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200',
        value ? 'left-[18px]' : 'left-0.5'
      )} />
    </button>
  )
}
