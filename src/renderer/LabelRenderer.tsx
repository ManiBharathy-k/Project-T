import React, { useRef, useImperativeHandle, forwardRef } from 'react'
import type { TemplateDefinition } from '../types/template'
import type { LabelEntry } from '../types/label'
import { useCustomizationStore, type LabelCustomization, type LogoPosition } from '../store/useCustomizationStore'

export interface LabelRendererHandle {
  getElement: () => HTMLDivElement | null
}

interface LabelRendererProps {
  template: TemplateDefinition
  entry: LabelEntry
  previewScale?: number
  useCustomization?: boolean
  customizationOverride?: Partial<LabelCustomization>
  className?: string
  style?: React.CSSProperties
}

// ─── TAFE Wheat icon — accurate outline recreation of the official logo ────────
function TafeWheatIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Vertical stem */}
      <line x1="60" y1="158" x2="60" y2="10" stroke="#009245" strokeWidth="7" strokeLinecap="round" />

      {/* Bottom pair — largest */}
      <path d="M57 130 C57 130 20 122 18 98 C18 98 42 88 57 102 Z"
        stroke="#009245" strokeWidth="5" strokeLinejoin="round" fill="none" />
      <path d="M63 130 C63 130 100 122 102 98 C102 98 78 88 63 102 Z"
        stroke="#009245" strokeWidth="5" strokeLinejoin="round" fill="none" />

      {/* Middle pair */}
      <path d="M57 100 C57 100 22 91 21 68 C21 68 46 59 57 74 Z"
        stroke="#009245" strokeWidth="5" strokeLinejoin="round" fill="none" />
      <path d="M63 100 C63 100 98 91 99 68 C99 68 74 59 63 74 Z"
        stroke="#009245" strokeWidth="5" strokeLinejoin="round" fill="none" />

      {/* Top pair — smallest */}
      <path d="M57 70 C57 70 27 62 27 42 C27 42 50 34 57 48 Z"
        stroke="#009245" strokeWidth="5" strokeLinejoin="round" fill="none" />
      <path d="M63 70 C63 70 93 62 93 42 C93 42 70 34 63 48 Z"
        stroke="#009245" strokeWidth="5" strokeLinejoin="round" fill="none" />

      {/* Crown tip */}
      <path d="M60 10 C60 10 48 22 60 32 C72 22 60 10 60 10 Z"
        stroke="#009245" strokeWidth="4" fill="none" />
    </svg>
  )
}

// ─── Built-in TAFE combined logo (TAFE text + wheat) — moves together ────────
function TafeLogoCombo({ height }: { height: number }) {
  const wheatH       = Math.round(height * 0.90)
  const tafeFontSize = Math.round(height * 0.72)
  const gap          = Math.round(height * 0.08)

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap,
      height,
      flexShrink: 0,
    }}>
      <span style={{
        fontFamily: '"Arial Black", "Arial Bold", Arial, Impact, sans-serif',
        fontSize: tafeFontSize,
        fontWeight: 900,
        color: '#E31224',
        lineHeight: 1,
        letterSpacing: '0.01em',
        userSelect: 'none',
        display: 'inline-block',
      }}>
        TAFE
      </span>
      <TafeWheatIcon size={wheatH} />
    </div>
  )
}

// ─── Auto-scale text to fill available space ──────────────────────────────────
function fitFontSize(
  text: string,
  fontFamily: string,
  fontWeight: string,
  maxW: number,
  maxH: number,
  maxFs: number,
  minFs: number
): number {
  if (typeof document === 'undefined' || maxW <= 0 || maxH <= 0) return minFs
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  let lo = Math.max(1, minFs), hi = maxFs, best = lo
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    ctx.font = `${fontWeight} ${mid}px "${fontFamily}"`
    const w = ctx.measureText(text).width
    const h = mid * 1.15
    if (w <= maxW && h <= maxH) { best = mid; lo = mid + 1 }
    else hi = mid - 1
  }
  return best
}

// ─── Logo CSS positioning from 9-grid position ────────────────────────────────
function getLogoStyle(
  position: LogoPosition,
  pad: number,
  logoW: number,
  logoH: number
): React.CSSProperties {
  const base: React.CSSProperties = {
    position: 'absolute',
    width: logoW,
    height: logoH,
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  }
  const map: Record<LogoPosition, React.CSSProperties> = {
    'top-left':      { ...base, top: pad,   left: pad },
    'top-center':    { ...base, top: pad,   left: '50%', transform: 'translateX(-50%)' },
    'top-right':     { ...base, top: pad,   right: pad },
    'middle-left':   { ...base, top: '50%', left: pad,  transform: 'translateY(-50%)' },
    'middle-center': { ...base, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' },
    'middle-right':  { ...base, top: '50%', right: pad, transform: 'translateY(-50%)' },
    'bottom-left':   { ...base, bottom: pad, left: pad },
    'bottom-center': { ...base, bottom: pad, left: '50%', transform: 'translateX(-50%)' },
    'bottom-right':  { ...base, bottom: pad, right: pad },
  }
  return map[position]
}

// ─── Compute text zones that avoid the logo block ────────────────────────────
// Returns {pnTop, pnHeight, descTop, descHeight, left, width}
function computeTextZones(
  W: number, H: number,
  padding: number,
  logoPosition: LogoPosition,
  logoH: number,
  logoW: number,
  logoPad: number,
): { pnTop: number; pnH: number; descTop: number; descH: number; left: number; width: number } {
  const innerW = W - padding * 2
  const innerH = H - padding * 2

  const isTop    = logoPosition.startsWith('top')
  const isBottom = logoPosition.startsWith('bottom')
  const isLeft   = logoPosition.endsWith('left')
  const isRight  = logoPosition.endsWith('right')
  const isMiddle = logoPosition.startsWith('middle')

  const logoBlockH = logoH + logoPad * 2
  const logoBlockW = logoW + logoPad

  // Default: logo at top → text below
  let textTop    = padding
  let textHeight = innerH
  let textLeft   = padding
  let textWidth  = innerW

  if (isTop) {
    textTop    = padding + logoBlockH
    textHeight = innerH - logoBlockH
  } else if (isBottom) {
    textHeight = innerH - logoBlockH
  } else if (isLeft && isMiddle) {
    textLeft  = padding + logoBlockW
    textWidth = innerW - logoBlockW
  } else if (isRight && isMiddle) {
    textWidth = innerW - logoBlockW
  }

  // Split remaining area: part number 54%, description 46%
  const pnH   = Math.round(textHeight * 0.54)
  const descH = Math.max(10, textHeight - pnH)

  return {
    pnTop:   textTop,
    pnH,
    descTop: textTop + pnH,
    descH,
    left:    textLeft,
    width:   textWidth,
  }
}

// ─── Main Label Renderer ──────────────────────────────────────────────────────
export const LabelRenderer = forwardRef<LabelRendererHandle, LabelRendererProps>(
  ({ template, entry, previewScale = 1, useCustomization = true, customizationOverride, className, style }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const storeC = useCustomizationStore(s => s.customization)

    useImperativeHandle(ref, () => ({ getElement: () => containerRef.current }))

    const c: LabelCustomization = useCustomization
      ? { ...storeC, ...customizationOverride }
      : {
          widthMm:          template.widthMm,
          heightMm:         template.heightMm,
          backgroundColor:  template.backgroundColor,
          borderColor:      template.border.color,
          borderWidth:      template.border.width,
          borderStyle:      template.border.style as any,
          borderRadius:     template.border.radius ?? 0,
          showInnerBorder:  !!template.innerBorder,
          innerBorderColor: template.innerBorder?.color ?? '#64b5f6',
          showDivider:      false,
          dividerColor:     '#cccccc',
          dividerPosition:  30,
          logo:             null,
          partNumberOverride:  {},
          descriptionOverride: {},
          headerText:   '',
          showHeader:   false,
          headerColor:  '#888',
        }

    const isAbsolute = template.layoutType === 'absolute'
    const scale   = previewScale
    const W       = Math.round((c.widthMm  / 25.4) * 96 * scale)
    const H       = Math.round((c.heightMm / 25.4) * 96 * scale)
    
    const pxScaleX = isAbsolute ? W / template.widthPx : 1
    const pxScaleY = isAbsolute ? H / template.heightPx : 1

    const borderWStr = isAbsolute && template.border.width
      ? (Array.isArray(template.border.width) 
          ? template.border.width.map((v, i) => `${Math.max(1, Math.round(v * (i % 2 === 0 ? pxScaleY : pxScaleX)))}px`).join(' ') 
          : `${Math.max(1, Math.round(template.border.width * scale))}px`)
      : `${Math.max(1, Math.round(c.borderWidth * scale))}px`

    const rawInset  = template.innerBorder?.inset ?? 10
    const insets = Array.isArray(rawInset)
      ? rawInset.map((v, i) => Math.round(v * (i % 2 === 0 ? scale : scale))) // Simplifying scale for now as absolute uses pxScaleX/Y later
      : [rawInset, rawInset, rawInset, rawInset].map(v => Math.round(v * scale))

    // For absolute mode, we should use pxScaleX/Y for insets
    const finalInsets = isAbsolute && Array.isArray(rawInset)
      ? [
          Math.round(rawInset[0] * pxScaleY),
          Math.round(rawInset[1] * pxScaleX),
          Math.round(rawInset[2] * pxScaleY),
          Math.round(rawInset[3] * pxScaleX)
        ]
      : insets

    const innerBW    = Math.max(1, Math.round((template.innerBorder?.width ?? 2) * scale))

    // ── Auto Layout calculations ──────────────────────────────────────────
    let padding = 0, logoH = 0, logoW = 0, logoPad = 0, logoPosition = 'top-center'
    let zones = { pnTop: 0, pnH: 0, descTop: 0, descH: 0, left: 0, width: 0 }
    const hasCustomLogo  = !!(c.logo?.dataUrl || entry.logoDataUrl)
    const customLogoSrc  = c.logo?.dataUrl || entry.logoDataUrl || ''

    if (!isAbsolute) {
      const outerBW = Math.max(1, Math.round(c.borderWidth * scale))
      padding = outerBW + innerInset + innerBW + Math.round(4 * scale)
      logoPosition   = c.logo?.position ?? template.defaultLogoPosition ?? 'top-center'
      logoPad        = Math.round((c.logo?.padding ?? 4) * scale)
      const shortSide      = Math.min(W, H)
      const logoSizePct    = c.logo?.sizePercent ?? 24
      logoH          = Math.round(shortSide * logoSizePct / 100)
      logoW          = hasCustomLogo ? logoH : Math.round(logoH * 3.4)
      zones = computeTextZones(W, H, padding, logoPosition as any, logoH, logoW, logoPad)
    }

    const logoOpacity    = c.logo?.opacity ?? 1

    // ── Font settings ───────────────────────────────────────────────────────
    const pnOvr   = c.partNumberOverride
    const descOvr = c.descriptionOverride

    const pnField = template.fields.find(f => f.key === 'partNumber')
    const descField = template.fields.find(f => f.key === 'description')

    const pnFamily   = isAbsolute ? (pnField?.fontFamily ?? 'Anton') : (pnOvr.fontFamily ?? 'Impact')
    const pnWeight   = isAbsolute ? (pnField?.fontWeight ?? 'normal') : (pnOvr.fontWeight ?? '900')
    const pnColor    = isAbsolute ? (pnField?.color ?? '#2F2E97') : (pnOvr.color ?? '#1a237e')
    const pnMinFs    = Math.max(6,  Math.round((pnOvr.minFontSize  ?? 10) * scale))
    const pnMaxFs    = isAbsolute ? Math.round((pnField?.fontSize ?? 220) * pxScaleY) : Math.min(W * 0.92, Math.round((pnOvr.maxFontSize ?? 160) * scale))
    
    const descFamily = isAbsolute ? (descField?.fontFamily ?? 'Anton') : (descOvr.fontFamily ?? 'Impact')
    const descWeight = isAbsolute ? (descField?.fontWeight ?? 'normal') : (descOvr.fontWeight ?? '900')
    const descColor  = isAbsolute ? (descField?.color ?? '#2F2E97') : (descOvr.color ?? '#1a237e')
    const descMinFs  = Math.max(6,  Math.round((descOvr.minFontSize  ?? 10) * scale))
    const descMaxFs  = isAbsolute ? Math.round((descField?.fontSize ?? 120) * pxScaleY) : Math.min(W * 0.92, Math.round((descOvr.maxFontSize ?? 120) * scale))

    const pnText   = (entry.partNumber  || 'PART-000000').toUpperCase()
    const descText = (entry.description || 'DESCRIPTION').toUpperCase()

    const textPadH = isAbsolute ? 0 : Math.round(4 * scale)
    const textPadV = isAbsolute ? 0 : Math.round(3 * scale)

    const pnW = isAbsolute ? (pnField?.width ?? 0) * pxScaleX : zones.width - textPadH * 2
    const pnH = isAbsolute ? (pnField?.height ?? 0) * pxScaleY : zones.pnH - textPadV * 2
    const pnFS = fitFontSize(pnText, pnFamily, pnWeight, pnW, pnH, pnMaxFs, pnMinFs)

    const descW = isAbsolute ? (descField?.width ?? 0) * pxScaleX : zones.width - textPadH * 2
    const descH = isAbsolute ? (descField?.height ?? 0) * pxScaleY : zones.descH - textPadV * 2
    const descFS = fitFontSize(descText, descFamily, descWeight, descW, descH, descMaxFs, descMinFs)

    return (
      <div
        ref={containerRef}
        className={className}
        data-label-id={entry.id}
        style={{
          position: 'relative',
          width: W,
          height: H,
          flexShrink: 0,
          backgroundColor: isAbsolute ? template.backgroundColor : c.backgroundColor,
          borderStyle: isAbsolute ? template.border.style : c.borderStyle,
          borderColor: isAbsolute ? template.border.color : c.borderColor,
          borderWidth: borderWStr,
          borderRadius: c.borderRadius * scale,
          overflow: 'hidden',
          boxSizing: 'border-box',
          ...style,
        }}
      >
        {c.showInnerBorder && (
          <div style={{
            position: 'absolute',
            top: finalInsets[0], 
            right: finalInsets[1],
            bottom: finalInsets[2],
            left: finalInsets[3],
            backgroundColor: isAbsolute ? '#F2F2F2' : 'transparent', // White inner plate for TAFE v2
            border: `${innerBW}px solid ${isAbsolute && template.innerBorder ? template.innerBorder.color : c.innerBorderColor}`,
            borderRadius: Math.max(0, (c.borderRadius * scale) - finalInsets[0] * 0.4),
            pointerEvents: 'none',
            zIndex: 1,
            boxSizing: 'border-box',
          }} />
        )}

        <div style={{
          ...(isAbsolute && template.logoArea
            ? {
                position: 'absolute',
                top: template.logoArea.y * pxScaleY,
                left: template.logoArea.x * pxScaleX,
                width: template.logoArea.width * pxScaleX,
                height: template.logoArea.height * pxScaleY,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }
            : getLogoStyle(logoPosition as any, logoPad + padding - Math.round(4*scale), logoW, logoH)),
          opacity: logoOpacity,
        }}>
          {hasCustomLogo ? (
            <img src={customLogoSrc} alt="logo" crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          ) : (
            <TafeLogoCombo height={isAbsolute && template.logoArea ? template.logoArea.height * pxScaleY : logoH} />
          )}
        </div>

        <div style={{
          position: 'absolute',
          top:    isAbsolute && pnField ? pnField.y * pxScaleY : zones.pnTop,
          left:   isAbsolute && pnField ? pnField.x * pxScaleX : zones.left,
          width:  isAbsolute && pnField ? pnField.width * pxScaleX : zones.width,
          height: isAbsolute && pnField ? pnField.height * pxScaleY : zones.pnH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: isAbsolute && pnField?.textAlign === 'center' ? 'center' : 'flex-start',
          padding: `${textPadV}px ${textPadH}px`,
          boxSizing: 'border-box',
          overflow: 'hidden',
          zIndex: 5,
        }}>
          <span style={{
            fontFamily:  `"${pnFamily}", "Arial Black", Impact, sans-serif`,
            fontSize:     pnFS,
            fontWeight:   pnWeight,
            color:        pnColor,
            lineHeight:   1.05,
            letterSpacing: '-0.01em',
            whiteSpace:   'nowrap',
            overflow:     'hidden',
            textOverflow: 'clip',
            display:      'block',
            maxWidth:     '100%',
            textTransform: isAbsolute ? (pnField?.textTransform as any) : (pnOvr.textTransform ?? 'uppercase'),
          }}>
            {pnText}
          </span>
        </div>

        <div style={{
          position: 'absolute',
          top:    isAbsolute && descField ? descField.y * pxScaleY : zones.descTop,
          left:   isAbsolute && descField ? descField.x * pxScaleX : zones.left,
          width:  isAbsolute && descField ? descField.width * pxScaleX : zones.width,
          height: isAbsolute && descField ? descField.height * pxScaleY : zones.descH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: isAbsolute && descField?.textAlign === 'center' ? 'center' : 'flex-start',
          padding: `${textPadV}px ${textPadH}px`,
          boxSizing: 'border-box',
          overflow: 'hidden',
          zIndex: 5,
        }}>
          <span style={{
            fontFamily:  `"${descFamily}", "Arial Black", Impact, sans-serif`,
            fontSize:     descFS,
            fontWeight:   descWeight,
            color:        descColor,
            lineHeight:   1.05,
            letterSpacing: '-0.01em',
            whiteSpace:   'nowrap',
            overflow:     'hidden',
            textOverflow: 'clip',
            display:      'block',
            maxWidth:     '100%',
            textTransform: isAbsolute ? (descField?.textTransform as any) : (descOvr.textTransform ?? 'uppercase'),
          }}>
            {descText}
          </span>
        </div>
      </div>
    )
  }
)

LabelRenderer.displayName = 'LabelRenderer'
