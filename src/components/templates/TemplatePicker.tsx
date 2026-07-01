import React from 'react'
import { cn } from '../../utils/cn'
import type { TemplateDefinition } from '../../types/template'
import { useTemplateStore } from '../../store/useTemplateStore'
import { Check, Layers } from 'lucide-react'

interface TemplateCardProps {
  template: TemplateDefinition
  isSelected: boolean
  onSelect: () => void
}

const categoryColors: Record<TemplateDefinition['category'], string> = {
  'industrial':   'text-[#f0a500] bg-[#f0a50015]',
  'spare-part':   'text-[#58a6ff] bg-[#58a6ff15]',
  'machinery':    'text-[#8b949e] bg-[#8b949e15]',
  'compact':      'text-[#3fb950] bg-[#3fb95015]',
}

export function TemplateCard({ template, isSelected, onSelect }: TemplateCardProps) {
  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      className={cn(
        'relative p-3 rounded-md border cursor-pointer transition-all duration-150 group',
        'hover:border-[#30363d] hover:bg-[#1c2128]',
        isSelected
          ? 'border-[#f0a500] bg-[#f0a50008] shadow-[0_0_0_1px_#f0a500,0_0_12px_#f0a50020]'
          : 'border-[#21262d] bg-[#161b22]'
      )}
      aria-selected={isSelected}
      id={`template-card-${template.id}`}
    >
      {/* Selected checkmark */}
      {isSelected && (
        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#f0a500] flex items-center justify-center">
          <Check size={10} className="text-[#0d0f14]" strokeWidth={3} />
        </div>
      )}

      {/* Template preview block */}
      <div
        className="w-full mb-2.5 rounded border border-[#21262d] flex items-center justify-center overflow-hidden"
        style={{
          aspectRatio: `${template.widthMm}/${template.heightMm}`,
          maxHeight: '56px',
          backgroundColor: template.backgroundColor,
          borderColor: template.border.color,
          borderWidth: `${Math.min(template.border.width, 2)}px`,
        }}
      >
        {/* Mini preview — just the part number mock */}
        <div
          style={{
            fontFamily: 'Roboto Mono, monospace',
            fontSize: `${Math.max(7, Math.min(10, template.widthMm / 12))}px`,
            fontWeight: 'bold',
            color: template.fields.find(f => f.key === 'partNumber')?.color ?? '#f0a500',
            letterSpacing: '0.05em',
          }}
        >
          PART-XXXXXX
        </div>
      </div>

      {/* Template info */}
      <div className="space-y-1">
        <div className="flex items-start justify-between gap-1">
          <span className={cn(
            'text-[11px] font-semibold leading-tight',
            isSelected ? 'text-[#e6edf3]' : 'text-[#c9d1d9] group-hover:text-[#e6edf3]',
            'transition-colors'
          )}>
            {template.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded-sm', categoryColors[template.category])}>
            {template.category}
          </span>
          <span className="text-[10px] font-mono text-[#6e7681]">
            {template.widthMm}×{template.heightMm}mm
          </span>
        </div>
      </div>
    </div>
  )
}

export function TemplatePicker() {
  const { templates, selectedTemplateId, selectTemplate } = useTemplateStore()

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[#21262d] flex-shrink-0">
        <Layers size={13} className="text-[#f0a500]" />
        <span className="text-xs font-semibold text-[#e6edf3] uppercase tracking-wider">Templates</span>
        <span className="ml-auto text-[10px] font-mono text-[#6e7681]">{templates.length}</span>
      </div>

      {/* Template list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {templates.map(template => (
          <TemplateCard
            key={template.id}
            template={template}
            isSelected={template.id === selectedTemplateId}
            onSelect={() => selectTemplate(template.id)}
          />
        ))}
      </div>

      {/* Template dimensions info */}
      {selectedTemplateId && (
        <div className="px-3 py-2 border-t border-[#21262d] bg-[#0d1117] flex-shrink-0">
          {(() => {
            const t = templates.find(t => t.id === selectedTemplateId)
            if (!t) return null
            return (
              <div className="space-y-1 text-[10px] font-mono text-[#6e7681]">
                <div className="flex justify-between">
                  <span>Size</span>
                  <span className="text-[#e6edf3]">{t.widthMm}×{t.heightMm}mm</span>
                </div>
                <div className="flex justify-between">
                  <span>Pixels (96ppi)</span>
                  <span className="text-[#e6edf3]">{t.widthPx}×{t.heightPx}px</span>
                </div>
                <div className="flex justify-between">
                  <span>Fields</span>
                  <span className="text-[#e6edf3]">{t.fields.filter(f => f.type === 'text').length} text + {t.fields.filter(f => f.type === 'image').length} image</span>
                </div>
              </div>
            )
          })()}
        </div>
      )}
    </div>
  )
}
