import React, { useRef, useCallback, useMemo } from 'react'
import { Virtuoso } from 'react-virtuoso'
import { motion, AnimatePresence } from 'framer-motion'
import { useLabelStore } from '../../store/useLabelStore'
import { useTemplateStore } from '../../store/useTemplateStore'
import { useSettingsStore } from '../../store/useSettingsStore'
import { useCustomizationStore } from '../../store/useCustomizationStore'
import { LabelRenderer, type LabelRendererHandle } from '../../renderer/LabelRenderer'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Layers, Upload, Trash2, CheckSquare, Square } from 'lucide-react'
import type { LabelEntry } from '../../types/label'
import { cn } from '../../utils/cn'
import { useAppStore } from '../../store/useAppStore'

// Render a grid row of labels (we render 1 per row in virtualized list for simplicity)
interface LabelCardProps {
  entry: LabelEntry
  isSelected: boolean
  onToggle: () => void
}

function LabelCard({ entry, isSelected, onToggle }: LabelCardProps) {
  const { selectedTemplate } = useTemplateStore()
  const { previewZoom } = useSettingsStore()
  const { customization } = useCustomizationStore()

  if (!selectedTemplate) return null

  // Target display width in pixels for the preview card
  const TARGET_W = 200 * previewZoom
  // Compute scale so label fits within card at user zoom level
  const templatePxW = Math.round((customization.widthMm / 25.4) * 96)
  const scale = Math.max(0.2, Math.min(TARGET_W / templatePxW, 1.5))

  const statusVariant: Record<LabelEntry['status'], 'default' | 'info' | 'success' | 'error'> = {
    pending:    'default',
    generating: 'info',
    done:       'success',
    error:      'error',
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.12 }}
      className={cn(
        'label-preview-wrapper group flex-col gap-2 cursor-pointer',
        isSelected && 'selected'
      )}
      onClick={onToggle}
      role="checkbox"
      aria-checked={isSelected}
      aria-label={`Label ${entry.partNumber}`}
      id={`label-card-${entry.id}`}
    >
      {/* Selection indicator */}
      <div className="w-full flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          {isSelected
            ? <CheckSquare size={12} className="text-[#f0a500]" />
            : <Square size={12} className="text-[#6e7681] group-hover:text-[#8b949e]" />
          }
          <span className="text-[10px] font-mono text-[#8b949e] truncate max-w-[120px]">
            {entry.partNumber}
          </span>
        </div>
        <Badge variant={statusVariant[entry.status]} size="sm">
          {entry.status}
        </Badge>
      </div>

      {/* Label render */}
      <LabelRenderer
        template={selectedTemplate}
        entry={entry}
        previewScale={scale}
      />

      {/* Description */}
      <p className="text-[10px] text-[#6e7681] text-center truncate w-full max-w-[200px]">
        {entry.description}
      </p>
    </motion.div>
  )
}

export function PreviewArea() {
  const { entries, selectedIds, toggleEntry, selectAll, deselectAll, clearAll, totalCount } = useLabelStore()
  const { openImport } = useAppStore()

  const allSelected = selectedIds.size === totalCount && totalCount > 0

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#0d0f14]">
      {/* Panel header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#21262d] bg-[#161b22] flex-shrink-0">
        <Layers size={13} className="text-[#8b949e]" />
        <span className="text-xs font-semibold text-[#e6edf3] uppercase tracking-wider">Preview</span>
        {totalCount > 0 && (
          <span className="text-[10px] font-mono text-[#6e7681] ml-1">
            ({totalCount} label{totalCount !== 1 ? 's' : ''})
          </span>
        )}

        <div className="flex-1" />

        {totalCount > 0 && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost" size="xs"
              onClick={allSelected ? deselectAll : selectAll}
              id="btn-select-all"
            >
              {allSelected ? 'Deselect All' : 'Select All'}
            </Button>
            <Button
              variant="ghost" size="xs"
              onClick={clearAll}
              className="text-[#f85149] hover:text-[#f85149] hover:bg-[#3d1f1f]"
              id="btn-clear-all"
            >
              <Trash2 size={11} />
            </Button>
          </div>
        )}
      </div>

      {/* Content */}
      {totalCount === 0 ? (
        <EmptyState onImport={openImport} />
      ) : (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            <AnimatePresence mode="popLayout">
              {entries.map(entry => (
                <LabelCard
                  key={entry.id}
                  entry={entry}
                  isSelected={selectedIds.has(entry.id)}
                  onToggle={() => toggleEntry(entry.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  )
}

function EmptyState({ onImport }: { onImport: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5 text-center p-8">
      <div className="w-16 h-16 rounded-xl border-2 border-dashed border-[#30363d] flex items-center justify-center">
        <Layers size={28} className="text-[#30363d]" />
      </div>
      <div>
        <h2 className="text-base font-semibold text-[#e6edf3] mb-1.5">No Labels Yet</h2>
        <p className="text-sm text-[#6e7681] max-w-xs">
          Import bulk data to generate industrial labels. Supports the standard block format and CSV.
        </p>
      </div>
      <Button variant="accent" size="md" leftIcon={<Upload size={14} />} onClick={onImport} id="btn-import-empty">
        Import Data
      </Button>
      <div className="text-xs text-[#6e7681] font-mono bg-[#161b22] border border-[#21262d] rounded-md px-3 py-2 text-left space-y-0.5">
        <div className="text-[#8b949e] mb-1">Example format:</div>
        <div className="text-[#e6edf3]">1347c00701</div>
        <div className="text-[#8b949e]">GEAR SHIFT ARM</div>
        <div>&nbsp;</div>
        <div className="text-[#e6edf3]">1547c03101</div>
        <div className="text-[#8b949e]">ARM GEAR SHIFT-CM</div>
      </div>
    </div>
  )
}
