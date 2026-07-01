import React from 'react'
import { useLabelStore } from '../../store/useLabelStore'
import { useTemplateStore } from '../../store/useTemplateStore'
import { useExportStore } from '../../store/useExportStore'
import { useSettingsStore } from '../../store/useSettingsStore'
import { Circle } from 'lucide-react'

export function StatusBar() {
  const { totalCount, selectedCount, lastParseResult } = useLabelStore()
  const { selectedTemplate } = useTemplateStore()
  const { isExporting, activeJob } = useExportStore()
  const { defaultDpi, defaultFormat } = useSettingsStore()

  return (
    <div className="flex items-center h-7 px-3 gap-4 bg-[#161b22] border-t border-[#21262d] flex-shrink-0 text-[11px] font-mono">
      {/* Ready / Status */}
      <div className="flex items-center gap-1.5">
        <Circle
          size={7}
          className={isExporting ? 'fill-[#f0a500] text-[#f0a500]' : 'fill-[#3fb950] text-[#3fb950]'}
        />
        <span className={isExporting ? 'text-[#f0a500]' : 'text-[#3fb950]'}>
          {isExporting ? 'Exporting…' : 'Ready'}
        </span>
      </div>

      <div className="w-px h-3 bg-[#21262d]" />

      {/* Label count */}
      <span className="text-[#8b949e]">
        <span className="text-[#e6edf3]">{totalCount}</span> label{totalCount !== 1 ? 's' : ''}
        {selectedCount > 0 && (
          <span className="text-[#f0a500] ml-2">· {selectedCount} selected</span>
        )}
      </span>

      {/* Template */}
      {selectedTemplate && (
        <>
          <div className="w-px h-3 bg-[#21262d]" />
          <span className="text-[#8b949e]">
            Template: <span className="text-[#e6edf3]">{selectedTemplate.name}</span>
            <span className="text-[#6e7681] ml-1.5">
              {selectedTemplate.widthMm}×{selectedTemplate.heightMm}mm
            </span>
          </span>
        </>
      )}

      <div className="w-px h-3 bg-[#21262d]" />

      {/* DPI + Format */}
      <span className="text-[#8b949e]">
        <span className="text-[#e6edf3]">{defaultDpi}</span> DPI
        <span className="mx-1">·</span>
        <span className="text-[#e6edf3] uppercase">{defaultFormat}</span>
      </span>

      {/* Export progress */}
      {isExporting && activeJob && (
        <>
          <div className="w-px h-3 bg-[#21262d]" />
          <span className="text-[#f0a500]">
            {activeJob.processedCount}/{activeJob.totalCount}
            <span className="ml-1 text-[#6e7681]">({activeJob.progress}%)</span>
          </span>
        </>
      )}

      {/* Parse info */}
      {lastParseResult && lastParseResult.skipped > 0 && (
        <>
          <div className="w-px h-3 bg-[#21262d]" />
          <span className="text-[#d29922]">
            {lastParseResult.skipped} block{lastParseResult.skipped !== 1 ? 's' : ''} skipped
          </span>
        </>
      )}

      <div className="flex-1" />

      {/* Right side */}
      <span className="text-[#6e7681]">Industrial Label Generator</span>
    </div>
  )
}
