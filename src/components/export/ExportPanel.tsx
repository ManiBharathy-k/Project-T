import React from 'react'
import { Download, FolderOpen, Settings2, ChevronDown, ArrowDownToLine, FileArchive, FileText, Image } from 'lucide-react'
import { Button } from '../ui/Button'
import { Progress } from '../ui/Progress'
import { Badge } from '../ui/Badge'
import { useExport } from '../../hooks/useExport'
import { useExportStore } from '../../store/useExportStore'
import { useSettingsStore } from '../../store/useSettingsStore'
import { useLabelStore } from '../../store/useLabelStore'
import { cn } from '../../utils/cn'
import { formatDuration } from '../../utils/format'

const FORMAT_ICONS: Record<string, React.ReactNode> = {
  png: <Image size={13} />,
  jpg: <Image size={13} />,
  pdf: <FileText size={13} />,
  zip: <FileArchive size={13} />,
}

export function ExportPanel() {
  const { startExport, cancelExport, isExporting } = useExport()
  const { activeJob, jobs, clearCompletedJobs } = useExportStore()
  const { defaultDpi, defaultFormat, update } = useSettingsStore()
  const { totalCount, selectedCount } = useLabelStore()

  const exportCount = selectedCount > 0 ? selectedCount : totalCount

  const handlePickOutputDir = async () => {
    const result = await window.api.dialog.openDir()
    if (!result.canceled && result.filePaths[0]) {
      update({ defaultOutputDir: result.filePaths[0] })
    }
  }

  const completedJobs = jobs.filter(j => j.status === 'done' || j.status === 'failed')

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[#21262d] flex-shrink-0">
        <Download size={13} className="text-[#f0a500]" />
        <span className="text-xs font-semibold text-[#e6edf3] uppercase tracking-wider">Export</span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Quick Export */}
        <div className="space-y-2">
          <span className="text-[10px] font-semibold text-[#6e7681] uppercase tracking-wider">Quick Export</span>

          <div className="grid grid-cols-2 gap-1.5">
            {(['png', 'jpg', 'pdf', 'zip'] as const).map(fmt => (
              <button
                key={fmt}
                onClick={() => startExport({ format: fmt })}
                disabled={isExporting || totalCount === 0}
                id={`btn-quick-export-${fmt}`}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 px-2 rounded-md border transition-all text-xs font-medium',
                  'disabled:opacity-40 disabled:cursor-not-allowed',
                  defaultFormat === fmt
                    ? 'border-[#f0a50060] bg-[#f0a50010] text-[#f0a500]'
                    : 'border-[#21262d] bg-[#161b22] text-[#8b949e] hover:border-[#30363d] hover:text-[#e6edf3] hover:bg-[#1c2128]'
                )}
              >
                {FORMAT_ICONS[fmt]}
                <span className="uppercase">{fmt}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="h-px bg-[#21262d]" />

        {/* DPI Selection */}
        <div className="space-y-2">
          <span className="text-[10px] font-semibold text-[#6e7681] uppercase tracking-wider">Resolution</span>
          <div className="flex gap-1.5">
            {([300, 600] as const).map(dpi => (
              <button
                key={dpi}
                onClick={() => update({ defaultDpi: dpi })}
                id={`btn-dpi-${dpi}`}
                className={cn(
                  'flex-1 py-1.5 rounded text-xs font-mono font-medium border transition-all',
                  defaultDpi === dpi
                    ? 'border-[#f0a500] bg-[#f0a50010] text-[#f0a500]'
                    : 'border-[#21262d] bg-[#161b22] text-[#8b949e] hover:border-[#30363d] hover:text-[#e6edf3]'
                )}
              >
                {dpi} DPI
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#6e7681]">
            {defaultDpi === 300 ? 'Standard print quality' : 'High-fidelity engraving quality'}
          </p>
        </div>

        {/* Label count summary */}
        {totalCount > 0 && (
          <>
            <div className="h-px bg-[#21262d]" />
            <div className="bg-[#0d1117] rounded-md p-2.5 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-[#8b949e]">
                <span>Total labels</span>
                <span className="text-[#e6edf3]">{totalCount}</span>
              </div>
              {selectedCount > 0 && (
                <div className="flex justify-between text-[#8b949e]">
                  <span>Selected</span>
                  <span className="text-[#f0a500]">{selectedCount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#8b949e]">
                <span>Will export</span>
                <span className="text-[#3fb950]">{exportCount}</span>
              </div>
            </div>
          </>
        )}

        {/* Active Export Progress */}
        {isExporting && activeJob && (
          <>
            <div className="h-px bg-[#21262d]" />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#f0a500] uppercase tracking-wider">Exporting…</span>
                <Badge variant="info" size="sm">{activeJob.progress}%</Badge>
              </div>
              <Progress value={activeJob.progress} size="md" variant="accent" />
              <div className="text-[10px] text-[#6e7681] font-mono">
                {activeJob.processedCount} / {activeJob.totalCount} labels
              </div>
              <Button variant="danger" size="sm" onClick={cancelExport} className="w-full" id="btn-cancel-export-panel">
                Cancel Export
              </Button>
            </div>
          </>
        )}

        {/* Completed Jobs */}
        {completedJobs.length > 0 && (
          <>
            <div className="h-px bg-[#21262d]" />
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#6e7681] uppercase tracking-wider">Recent Exports</span>
                <button onClick={clearCompletedJobs} className="text-[10px] text-[#6e7681] hover:text-[#e6edf3] transition-colors">Clear</button>
              </div>
              {completedJobs.slice(-5).reverse().map(job => (
                <div key={job.id} className="flex items-center gap-2 py-1.5 px-2 bg-[#0d1117] rounded text-xs">
                  {FORMAT_ICONS[job.settings.format]}
                  <span className="flex-1 text-[#8b949e] truncate font-mono text-[10px]">
                    {job.totalCount} × {job.settings.format.toUpperCase()} @ {job.settings.dpi}dpi
                  </span>
                  <Badge variant={job.status === 'done' ? 'success' : 'error'} size="sm">
                    {job.status}
                  </Badge>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Primary Export Button */}
      <div className="p-3 border-t border-[#21262d] flex-shrink-0">
        <Button
          variant="accent"
          size="md"
          className="w-full"
          onClick={() => startExport()}
          disabled={isExporting || totalCount === 0}
          loading={isExporting}
          leftIcon={<ArrowDownToLine size={14} />}
          id="btn-primary-export"
        >
          {isExporting ? 'Exporting…' : `Export ${exportCount > 0 ? exportCount + ' ' : ''}Label${exportCount !== 1 ? 's' : ''}`}
        </Button>
      </div>
    </div>
  )
}
