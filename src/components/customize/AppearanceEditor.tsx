import React from 'react'
import { useCustomizationStore } from '../../store/useCustomizationStore'
import { SectionLabel, SliderRow, ColorRow } from './LogoUploader'
import { ToggleSwitch } from './TextEditor'
import { Palette } from 'lucide-react'
import { cn } from '../../utils/cn'

const BORDER_STYLES = [
  { label: 'Solid', value: 'solid' },
  { label: 'Dashed', value: 'dashed' },
  { label: 'Double', value: 'double' },
  { label: 'None', value: 'none' },
]

const COLOR_PRESETS: { name: string; bg: string; border: string }[] = [
  { name: 'Amber Dark',  bg: '#1a1e24', border: '#f0a500' },
  { name: 'Navy Silver', bg: '#0d1b2a', border: '#c0c0c0' },
  { name: 'White Navy',  bg: '#f5f5f5', border: '#0d1b2a' },
  { name: 'Steel Blue',  bg: '#1a2a3a', border: '#4a9eff' },
  { name: 'Safety Red',  bg: '#1a0a0a', border: '#e53e3e' },
  { name: 'Green Dark',  bg: '#0a1a0a', border: '#38a169' },
]

export function AppearanceEditor() {
  const { customization, update } = useCustomizationStore()
  const {
    backgroundColor, borderColor, borderWidth, borderStyle, borderRadius,
    showInnerBorder, innerBorderColor,
    showDivider, dividerColor, dividerPosition,
  } = customization

  return (
    <div className="space-y-4">

      {/* Color Presets */}
      <div className="space-y-2">
        <SectionLabel><Palette size={11} />Color Presets</SectionLabel>
        <div className="grid grid-cols-3 gap-1.5">
          {COLOR_PRESETS.map(preset => (
            <button
              key={preset.name}
              onClick={() => update({ backgroundColor: preset.bg, borderColor: preset.border })}
              id={`preset-${preset.name.replace(/\s+/g, '-').toLowerCase()}`}
              className="flex flex-col items-center gap-1 p-1.5 rounded border border-[#21262d] hover:border-[#30363d] transition-all group"
              title={preset.name}
            >
              <div className="w-full h-5 rounded border-2 flex-shrink-0"
                style={{ backgroundColor: preset.bg, borderColor: preset.border }} />
              <span className="text-[9px] text-[#6e7681] group-hover:text-[#8b949e] text-center leading-tight">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-[#21262d]" />

      {/* Background */}
      <div className="space-y-2">
        <SectionLabel>Background</SectionLabel>
        <ColorRow label="Color" value={backgroundColor} onChange={v => update({ backgroundColor: v })} id="bg-color" />
      </div>

      <div className="h-px bg-[#21262d]" />

      {/* Border */}
      <div className="space-y-2.5">
        <SectionLabel>Border</SectionLabel>
        <ColorRow label="Color" value={borderColor} onChange={v => update({ borderColor: v })} id="border-color" />

        {/* Border style pills */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8b949e] w-16 flex-shrink-0">Style</span>
          <div className="flex gap-1">
            {BORDER_STYLES.map(s => (
              <button
                key={s.value}
                onClick={() => update({ borderStyle: s.value as any })}
                id={`border-style-${s.value}`}
                className={cn(
                  'px-2 py-0.5 rounded text-[10px] border transition-all',
                  borderStyle === s.value
                    ? 'border-[#f0a500] bg-[#f0a50015] text-[#f0a500]'
                    : 'border-[#21262d] text-[#6e7681] hover:border-[#30363d] hover:text-[#e6edf3]'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <SliderRow
          label="Width"
          value={borderWidth}
          min={0} max={10} step={1}
          displayValue={`${borderWidth}px`}
          onChange={v => update({ borderWidth: v })}
          id="border-width"
        />
        <SliderRow
          label="Radius"
          value={borderRadius}
          min={0} max={20} step={1}
          displayValue={`${borderRadius}px`}
          onChange={v => update({ borderRadius: v })}
          id="border-radius"
        />
      </div>

      <div className="h-px bg-[#21262d]" />

      {/* Inner border */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <SectionLabel>Inner Border</SectionLabel>
          <ToggleSwitch value={showInnerBorder} onChange={v => update({ showInnerBorder: v })} id="toggle-inner-border" />
        </div>
        {showInnerBorder && (
          <ColorRow label="Color" value={innerBorderColor} onChange={v => update({ innerBorderColor: v })} id="inner-border-color" />
        )}
      </div>

      <div className="h-px bg-[#21262d]" />

      {/* Divider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <SectionLabel>Divider Line</SectionLabel>
          <ToggleSwitch value={showDivider} onChange={v => update({ showDivider: v })} id="toggle-divider" />
        </div>
        {showDivider && (
          <>
            <ColorRow label="Color" value={dividerColor} onChange={v => update({ dividerColor: v })} id="divider-color" />
            <SliderRow
              label="Position"
              value={dividerPosition}
              min={20} max={80} step={1}
              displayValue={`${dividerPosition}%`}
              onChange={v => update({ dividerPosition: v })}
              id="divider-position"
            />
          </>
        )}
      </div>
    </div>
  )
}
