import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, RotateCcw } from 'lucide-react'
import { useCustomizationStore, type LogoPosition } from '../../store/useCustomizationStore'
import { cn } from '../../utils/cn'

// 3×3 position grid — same 9 positions
const POSITIONS: { pos: LogoPosition; label: string; title: string }[] = [
  { pos: 'top-left',      label: '↖', title: 'Top Left' },
  { pos: 'top-center',    label: '↑', title: 'Top Center' },
  { pos: 'top-right',     label: '↗', title: 'Top Right' },
  { pos: 'middle-left',   label: '←', title: 'Middle Left' },
  { pos: 'middle-center', label: '·', title: 'Center' },
  { pos: 'middle-right',  label: '→', title: 'Middle Right' },
  { pos: 'bottom-left',   label: '↙', title: 'Bottom Left' },
  { pos: 'bottom-center', label: '↓', title: 'Bottom Center' },
  { pos: 'bottom-right',  label: '↘', title: 'Bottom Right' },
]

export function LogoUploader() {
  const { customization, updateLogo, updateLogoSettings } = useCustomizationStore()
  const { logo } = customization

  // Current position (default top-left if no logo object yet)
  const currentPosition: LogoPosition = logo?.position ?? 'top-left'
  const currentSize    = logo?.sizePercent ?? 28
  const currentOpacity = logo?.opacity     ?? 1
  const currentPadding = logo?.padding     ?? 6
  const hasCustomLogo  = !!logo?.dataUrl

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      updateLogo({
        dataUrl,
        fileName: file.name,
        position: currentPosition,
        sizePercent: currentSize,
        opacity: currentOpacity,
        padding: currentPadding,
      })
    }
    reader.readAsDataURL(file)
  }, [currentPosition, currentSize, currentOpacity, currentPadding, updateLogo])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.svg', '.webp'] },
    maxFiles: 1,
  })

  // Ensure a logo settings object exists (for position even without custom image)
  const ensureLogoSettings = (patch: Partial<typeof logo>) => {
    if (logo) {
      updateLogoSettings(patch as any)
    } else {
      // Create logo object with defaults + this patch (no dataUrl = use built-in)
      updateLogo({
        dataUrl: '',
        fileName: '',
        position: 'top-left',
        sizePercent: 28,
        opacity: 1,
        padding: 6,
        ...patch,
      } as any)
    }
  }

  const handleResetToTafe = () => {
    updateLogo({
      dataUrl: '',
      fileName: '',
      position: logo?.position ?? 'top-left',
      sizePercent: logo?.sizePercent ?? 28,
      opacity: logo?.opacity ?? 1,
      padding: logo?.padding ?? 6,
    })
  }

  return (
    <div className="space-y-3">

      {/* ─── Logo identity section ─── */}
      <div>
        <SectionLabel>Logo</SectionLabel>
        <p className="text-[10px] text-[#6e7681] mt-0.5">
          The TAFE logo is shown by default. Upload your own to replace it.
        </p>
      </div>

      {/* Custom logo preview OR upload button */}
      {hasCustomLogo ? (
        <div className="flex items-center gap-2 p-2 bg-[#0d1117] border border-[#30363d] rounded-md">
          <div className="w-10 h-10 bg-white rounded flex items-center justify-center overflow-hidden flex-shrink-0">
            <img src={logo!.dataUrl} alt="logo" className="w-full h-full object-contain" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#e6edf3] truncate">{logo!.fileName || 'Custom Logo'}</p>
            <p className="text-[10px] text-[#6e7681]">Custom logo active</p>
          </div>
          <div className="flex gap-1">
            {/* Replace */}
            <div {...getRootProps()}>
              <input {...getInputProps()} />
              <button className="text-[#6e7681] hover:text-[#e6edf3] hover:bg-[#21262d] p-1 rounded transition-colors" title="Replace logo">
                <Upload size={13} />
              </button>
            </div>
            {/* Reset to TAFE */}
            <button
              onClick={handleResetToTafe}
              className="text-[#6e7681] hover:text-[#f0a500] hover:bg-[#f0a50015] p-1 rounded transition-colors"
              title="Reset to TAFE logo"
              id="btn-reset-tafe-logo"
            >
              <RotateCcw size={13} />
            </button>
            {/* Remove entirely */}
            <button
              onClick={() => updateLogo(null)}
              className="text-[#6e7681] hover:text-[#f85149] hover:bg-[#3d1f1f] p-1 rounded transition-colors"
              title="Remove logo"
              id="btn-remove-logo"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      ) : (
        /* Built-in TAFE logo indicator + replace option */
        <div className="flex items-center gap-2 p-2 bg-[#0d1117] border border-[#1a237e40] rounded-md">
          {/* Mini TAFE preview */}
          <div className="w-10 h-10 bg-white rounded flex items-center justify-center flex-shrink-0 text-[10px] font-black text-[#c62828] border border-[#1a237e30]"
            style={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 11 }}>
            TAFE
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#e6edf3]">TAFE Default Logo</p>
            <p className="text-[10px] text-[#6e7681]">Built-in · position it below</p>
          </div>
          {/* Replace with custom */}
          <div {...getRootProps()}>
            <input {...getInputProps()} />
            <button
              className={cn(
                'text-[10px] px-2 py-1 rounded border transition-all font-medium',
                isDragActive
                  ? 'border-[#f0a500] text-[#f0a500] bg-[#f0a50015]'
                  : 'border-[#30363d] text-[#6e7681] hover:text-[#e6edf3] hover:border-[#8b949e]'
              )}
              id="btn-replace-logo"
            >
              Replace
            </button>
          </div>
        </div>
      )}

      {/* Drop zone when no custom logo */}
      {!hasCustomLogo && (
        <div
          {...getRootProps()}
          id="logo-drop-zone"
          className={cn(
            'border-2 border-dashed rounded-lg py-3 text-center cursor-pointer transition-all text-xs',
            isDragActive
              ? 'border-[#f0a500] bg-[#f0a50010] text-[#f0a500]'
              : 'border-[#21262d] text-[#6e7681] hover:border-[#30363d] hover:bg-[#1c2128]'
          )}
        >
          <input {...getInputProps()} />
          <Upload size={14} className="mx-auto mb-1" />
          {isDragActive ? 'Drop to replace' : 'Or drag a custom logo here (PNG, SVG, JPG)'}
        </div>
      )}

      {/* ─── Position picker ─── */}
      <div>
        <p className="text-[10px] text-[#6e7681] mb-2 uppercase tracking-wider font-semibold">
          Logo Position
        </p>
        <div className="grid grid-cols-3 gap-1 w-28 mx-auto">
          {POSITIONS.map(({ pos, label, title }) => (
            <button
              key={pos}
              onClick={() => ensureLogoSettings({ position: pos })}
              id={`logo-pos-${pos}`}
              title={title}
              className={cn(
                'w-8 h-8 rounded text-sm flex items-center justify-center transition-all border font-mono',
                currentPosition === pos
                  ? 'bg-[#1a237e] text-white border-[#1a237e] shadow-[0_0_8px_#1a237e60]'
                  : 'bg-[#21262d] text-[#8b949e] border-[#30363d] hover:bg-[#30363d] hover:text-[#e6edf3]'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Size slider ─── */}
      <SliderRow
        label="Logo size"
        value={currentSize}
        min={10} max={60} step={1}
        displayValue={`${currentSize}%`}
        onChange={v => ensureLogoSettings({ sizePercent: v })}
        id="logo-size"
      />

      {/* ─── Opacity slider ─── */}
      <SliderRow
        label="Opacity"
        value={Math.round(currentOpacity * 100)}
        min={10} max={100} step={5}
        displayValue={`${Math.round(currentOpacity * 100)}%`}
        onChange={v => ensureLogoSettings({ opacity: v / 100 })}
        id="logo-opacity"
      />

      {/* ─── Padding slider ─── */}
      <SliderRow
        label="Padding"
        value={currentPadding}
        min={0} max={20} step={1}
        displayValue={`${currentPadding}px`}
        onChange={v => ensureLogoSettings({ padding: v })}
        id="logo-padding"
      />
    </div>
  )
}

// ─── Shared primitives (re-exported for other editors) ────────────────────────
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold text-[#6e7681] uppercase tracking-wider flex items-center gap-1.5">
      {children}
    </p>
  )
}

export function SliderRow({
  label, value, min, max, step, displayValue, onChange, id
}: {
  label: string; value: number; min: number; max: number; step: number;
  displayValue: string; onChange: (v: number) => void; id: string
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#8b949e] w-16 flex-shrink-0">{label}</span>
      <input
        id={id}
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="flex-1 h-1 appearance-none bg-[#30363d] rounded-full outline-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#1a237e]
          [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-0"
      />
      <span className="text-[10px] font-mono text-[#e6edf3] w-8 text-right flex-shrink-0">{displayValue}</span>
    </div>
  )
}

export function ColorRow({ label, value, onChange, id }: {
  label: string; value: string; onChange: (v: string) => void; id: string
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#8b949e] flex-1">{label}</span>
      <div className="flex items-center gap-1.5">
        <div className="w-5 h-5 rounded border border-[#30363d] cursor-pointer overflow-hidden"
          style={{ backgroundColor: value }}>
          <input
            id={id}
            type="color"
            value={value}
            onChange={e => onChange(e.target.value)}
            className="opacity-0 w-full h-full cursor-pointer"
          />
        </div>
        <span className="text-[10px] font-mono text-[#8b949e] w-16">{value}</span>
      </div>
    </div>
  )
}
