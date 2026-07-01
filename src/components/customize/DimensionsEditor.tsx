import React from 'react'
import { useCustomizationStore } from '../../store/useCustomizationStore'
import { SectionLabel, SliderRow, ColorRow } from './LogoUploader'
import { Ruler, Maximize2 } from 'lucide-react'

const PRESETS = [
  { label: '100×50', w: 100, h: 50 },
  { label: '80×40',  w: 80,  h: 40 },
  { label: '150×80', w: 150, h: 80 },
  { label: '60×30',  w: 60,  h: 30 },
  { label: '120×60', w: 120, h: 60 },
  { label: 'Custom', w: 0,   h: 0  },
]

export function DimensionsEditor() {
  const { customization, update } = useCustomizationStore()
  const { widthMm, heightMm } = customization

  const matchedPreset = PRESETS.find(p => p.w === widthMm && p.h === heightMm)
  const activeLabel = matchedPreset?.label ?? 'Custom'

  return (
    <div className="space-y-3">
      <SectionLabel><Ruler size={11} />Dimensions</SectionLabel>

      {/* Preset chips */}
      <div className="flex flex-wrap gap-1">
        {PRESETS.filter(p => p.w > 0).map(preset => (
          <button
            key={preset.label}
            onClick={() => update({ widthMm: preset.w, heightMm: preset.h })}
            id={`dim-preset-${preset.label}`}
            className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium border transition-all ${
              activeLabel === preset.label
                ? 'border-[#f0a500] bg-[#f0a50015] text-[#f0a500]'
                : 'border-[#21262d] bg-[#161b22] text-[#8b949e] hover:border-[#30363d] hover:text-[#e6edf3]'
            }`}
          >
            {preset.label}mm
          </button>
        ))}
      </div>

      {/* Manual inputs */}
      <div className="grid grid-cols-2 gap-2">
        <DimInput
          label="Width (mm)"
          value={widthMm}
          min={20} max={500}
          onChange={v => update({ widthMm: v })}
          id="dim-width"
        />
        <DimInput
          label="Height (mm)"
          value={heightMm}
          min={10} max={500}
          onChange={v => update({ heightMm: v })}
          id="dim-height"
        />
      </div>

      {/* Aspect ratio indicator */}
      <div className="flex items-center gap-2 text-[10px] font-mono text-[#6e7681]">
        <Maximize2 size={10} />
        <span>{widthMm}×{heightMm}mm</span>
        <span>·</span>
        <span>{(widthMm / heightMm).toFixed(2)}:1</span>
        <span>·</span>
        <span>{Math.round((widthMm / 25.4) * 96)}×{Math.round((heightMm / 25.4) * 96)}px</span>
      </div>
    </div>
  )
}

function DimInput({ label, value, min, max, onChange, id }: {
  label: string; value: number; min: number; max: number;
  onChange: (v: number) => void; id: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[10px] text-[#6e7681] font-medium">{label}</label>
      <div className="flex items-center gap-1 bg-[#0d1117] border border-[#30363d] rounded px-2 h-8 focus-within:border-[#f0a500] transition-colors">
        <input
          id={id}
          type="number"
          min={min} max={max}
          value={value}
          onChange={e => {
            const v = Number(e.target.value)
            if (v >= min && v <= max) onChange(v)
          }}
          className="flex-1 bg-transparent text-sm font-mono text-[#e6edf3] outline-none w-full"
        />
        <span className="text-[10px] text-[#6e7681] flex-shrink-0">mm</span>
      </div>
    </div>
  )
}
