import React from 'react'
import { useCustomizationStore } from '../../store/useCustomizationStore'
import { SectionLabel, SliderRow, ColorRow } from './LogoUploader'
import { Type } from 'lucide-react'
import { cn } from '../../utils/cn'

const FONTS = ['Roboto Mono', 'Roboto', 'Inter', 'Arial', 'Courier New', 'Georgia', 'Impact']
const WEIGHTS: { label: string; value: string }[] = [
  { label: 'Light', value: '300' },
  { label: 'Normal', value: 'normal' },
  { label: 'Medium', value: '500' },
  { label: 'Semi', value: '600' },
  { label: 'Bold', value: 'bold' },
  { label: 'Heavy', value: '900' },
]
const TRANSFORMS = [
  { label: 'UPPER', value: 'uppercase' },
  { label: 'lower', value: 'lowercase' },
  { label: 'Aa', value: 'none' },
]

export function TextEditor() {
  const { customization, updatePartNumber, updateDescription, update } = useCustomizationStore()
  const { partNumberOverride: pn, descriptionOverride: desc, headerText, showHeader, headerColor } = customization

  return (
    <div className="space-y-4">

      {/* ─── Part Number ─── */}
      <div className="space-y-2.5">
        <SectionLabel><Type size={11} />Part Number Text</SectionLabel>

        <FontSelector
          value={pn.fontFamily ?? 'Roboto Mono'}
          onChange={v => updatePartNumber({ fontFamily: v })}
          id="pn-font"
        />

        <ColorRow
          label="Color"
          value={pn.color ?? '#f0a500'}
          onChange={v => updatePartNumber({ color: v })}
          id="pn-color"
        />

        <WeightSelector
          value={pn.fontWeight ?? 'bold'}
          onChange={v => updatePartNumber({ fontWeight: v as any })}
          id="pn-weight"
        />

        <TransformSelector
          value={pn.textTransform ?? 'uppercase'}
          onChange={v => updatePartNumber({ textTransform: v as any })}
          id="pn-transform"
        />

        <div className="grid grid-cols-2 gap-2">
          <SliderRow
            label="Min size"
            value={pn.minFontSize ?? 10}
            min={6} max={40} step={1}
            displayValue={`${pn.minFontSize ?? 10}px`}
            onChange={v => updatePartNumber({ minFontSize: v })}
            id="pn-min-size"
          />
          <SliderRow
            label="Max size"
            value={pn.maxFontSize ?? 60}
            min={12} max={120} step={2}
            displayValue={`${pn.maxFontSize ?? 60}px`}
            onChange={v => updatePartNumber({ maxFontSize: v })}
            id="pn-max-size"
          />
        </div>

        <AutoScaleToggle
          value={pn.autoScale ?? true}
          onChange={v => updatePartNumber({ autoScale: v })}
          id="pn-autoscale"
        />
      </div>

      <Divider />

      {/* ─── Description ─── */}
      <div className="space-y-2.5">
        <SectionLabel><Type size={11} />Description Text</SectionLabel>

        <FontSelector
          value={desc.fontFamily ?? 'Roboto'}
          onChange={v => updateDescription({ fontFamily: v })}
          id="desc-font"
        />

        <ColorRow
          label="Color"
          value={desc.color ?? '#c9d1d9'}
          onChange={v => updateDescription({ color: v })}
          id="desc-color"
        />

        <WeightSelector
          value={desc.fontWeight ?? '500'}
          onChange={v => updateDescription({ fontWeight: v as any })}
          id="desc-weight"
        />

        <TransformSelector
          value={desc.textTransform ?? 'uppercase'}
          onChange={v => updateDescription({ textTransform: v as any })}
          id="desc-transform"
        />

        <div className="grid grid-cols-2 gap-2">
          <SliderRow
            label="Min size"
            value={desc.minFontSize ?? 8}
            min={6} max={24} step={1}
            displayValue={`${desc.minFontSize ?? 8}px`}
            onChange={v => updateDescription({ minFontSize: v })}
            id="desc-min-size"
          />
          <SliderRow
            label="Max size"
            value={desc.maxFontSize ?? 24}
            min={8} max={60} step={1}
            displayValue={`${desc.maxFontSize ?? 24}px`}
            onChange={v => updateDescription({ maxFontSize: v })}
            id="desc-max-size"
          />
        </div>

        <AutoScaleToggle
          value={desc.autoScale ?? true}
          onChange={v => updateDescription({ autoScale: v })}
          id="desc-autoscale"
        />
      </div>

      <Divider />

      {/* ─── Header ─── */}
      <div className="space-y-2.5">
        <SectionLabel>Footer Label</SectionLabel>
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#8b949e]">Show footer</span>
          <ToggleSwitch value={showHeader} onChange={v => update({ showHeader: v })} id="show-header" />
        </div>
        {showHeader && (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-[#6e7681]">Footer text</label>
              <input
                id="header-text-input"
                type="text"
                value={headerText}
                onChange={e => update({ headerText: e.target.value })}
                maxLength={40}
                className="h-7 w-full bg-[#0d1117] border border-[#30363d] rounded px-2 text-xs font-mono text-[#e6edf3] outline-none focus:border-[#f0a500] transition-colors"
              />
            </div>
            <ColorRow
              label="Footer color"
              value={headerColor}
              onChange={v => update({ headerColor: v })}
              id="header-color"
            />
          </>
        )}
      </div>
    </div>
  )
}

// ─── Reusable sub-components ──────────────────────────────────────────────────
function Divider() {
  return <div className="h-px bg-[#21262d]" />
}

function FontSelector({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#8b949e] w-16 flex-shrink-0">Font</span>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="flex-1 h-7 bg-[#0d1117] border border-[#30363d] rounded px-2 text-xs text-[#e6edf3] outline-none focus:border-[#f0a500] transition-colors cursor-pointer"
      >
        {FONTS.map(f => (
          <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
        ))}
      </select>
    </div>
  )
}

function WeightSelector({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#8b949e] w-16 flex-shrink-0">Weight</span>
      <div id={id} className="flex gap-1 flex-wrap">
        {WEIGHTS.map(w => (
          <button
            key={w.value}
            onClick={() => onChange(w.value)}
            className={cn(
              'px-1.5 py-0.5 rounded text-[10px] border transition-all',
              value === w.value
                ? 'border-[#f0a500] bg-[#f0a50015] text-[#f0a500]'
                : 'border-[#21262d] text-[#6e7681] hover:border-[#30363d] hover:text-[#e6edf3]'
            )}
            style={{ fontWeight: w.value }}
          >
            {w.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function TransformSelector({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#8b949e] w-16 flex-shrink-0">Case</span>
      <div id={id} className="flex gap-1">
        {TRANSFORMS.map(t => (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={cn(
              'px-2 py-0.5 rounded text-xs border transition-all font-medium',
              value === t.value
                ? 'border-[#f0a500] bg-[#f0a50015] text-[#f0a500]'
                : 'border-[#21262d] text-[#6e7681] hover:border-[#30363d] hover:text-[#e6edf3]'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function AutoScaleToggle({ value, onChange, id }: { value: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <span className="text-xs text-[#8b949e]">Auto-scale font</span>
        <p className="text-[10px] text-[#6e7681]">Shrinks text to fit label</p>
      </div>
      <ToggleSwitch value={value} onChange={onChange} id={id} />
    </div>
  )
}

export function ToggleSwitch({ value, onChange, id }: { value: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      id={id}
      onClick={() => onChange(!value)}
      role="switch"
      aria-checked={value}
      className={cn(
        'relative w-8 h-4 rounded-full transition-colors duration-200 flex-shrink-0',
        value ? 'bg-[#f0a500]' : 'bg-[#30363d]'
      )}
    >
      <span className={cn(
        'absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all duration-200',
        value ? 'left-[18px]' : 'left-0.5'
      )} />
    </button>
  )
}
