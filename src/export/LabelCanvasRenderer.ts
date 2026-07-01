import type { TemplateDefinition } from '../types/template'
import type { LabelEntry } from '../types/label'
import type { LabelCustomization, LogoPosition } from '../store/useCustomizationStore'
import { mmToPx } from '../utils/dpi'

const WHEAT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" fill="none">
  <line x1="60" y1="158" x2="60" y2="10" stroke="#1b8c3e" stroke-width="7" stroke-linecap="round"/>
  <path d="M57 130 C57 130 20 122 18 98 C18 98 42 88 57 102 Z" stroke="#1b8c3e" stroke-width="5" fill="none"/>
  <path d="M63 130 C63 130 100 122 102 98 C102 98 78 88 63 102 Z" stroke="#1b8c3e" stroke-width="5" fill="none"/>
  <path d="M57 100 C57 100 22 91 21 68 C21 68 46 59 57 74 Z" stroke="#1b8c3e" stroke-width="5" fill="none"/>
  <path d="M63 100 C63 100 98 91 99 68 C99 68 74 59 63 74 Z" stroke="#1b8c3e" stroke-width="5" fill="none"/>
  <path d="M57 70 C57 70 27 62 27 42 C27 42 50 34 57 48 Z" stroke="#1b8c3e" stroke-width="5" fill="none"/>
  <path d="M63 70 C63 70 93 62 93 42 C93 42 70 34 63 48 Z" stroke="#1b8c3e" stroke-width="5" fill="none"/>
  <path d="M60 10 C60 10 48 22 60 32 C72 22 60 10 60 10 Z" stroke="#1b8c3e" stroke-width="4" fill="none"/>
</svg>`

function rRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image(); img.crossOrigin = 'anonymous'
    img.onload = () => res(img); img.onerror = rej
    img.src = src
  })
}

function svgUrl(svg: string) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

function fitFs(ctx: CanvasRenderingContext2D, text: string, font: string, maxW: number, maxH: number, hi: number, lo: number): number {
  let best = lo
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    ctx.font = `${font.replace('SIZE', String(mid))}`
    if (ctx.measureText(text).width <= maxW && mid * 1.15 <= maxH) { best = mid; lo = mid + 1 } else hi = mid - 1
  }
  return best
}

function logoXY(pos: LogoPosition, pad: number, lw: number, lh: number, W: number, H: number) {
  const m: Record<LogoPosition, [number, number]> = {
    'top-left':      [pad, pad],
    'top-center':    [(W - lw) / 2, pad],
    'top-right':     [W - pad - lw, pad],
    'middle-left':   [pad, (H - lh) / 2],
    'middle-center': [(W - lw) / 2, (H - lh) / 2],
    'middle-right':  [W - pad - lw, (H - lh) / 2],
    'bottom-left':   [pad, H - pad - lh],
    'bottom-center': [(W - lw) / 2, H - pad - lh],
    'bottom-right':  [W - pad - lw, H - pad - lh],
  }
  return m[pos]
}

export async function renderLabelToCanvas(
  entry: LabelEntry,
  template: TemplateDefinition,
  c: LabelCustomization,
  dpi = 300
): Promise<HTMLCanvasElement> {
  const scale = dpi / 96
  const W = mmToPx(c.widthMm, dpi)
  const H = mmToPx(c.heightMm, dpi)

  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')!

  const isAbsolute = template.layoutType === 'absolute'
  const pxScaleX = isAbsolute ? W / template.widthPx : 1
  const pxScaleY = isAbsolute ? H / template.heightPx : 1

  let borderTop = 0, borderRight = 0, borderBottom = 0, borderLeft = 0
  if (isAbsolute && template.border.width) {
    if (Array.isArray(template.border.width)) {
      borderTop = Math.round(template.border.width[0] * pxScaleY)
      borderRight = Math.round(template.border.width[1] * pxScaleX)
      borderBottom = Math.round(template.border.width[2] * pxScaleY)
      borderLeft = Math.round(template.border.width[3] * pxScaleX)
    } else {
      const v = Math.round(template.border.width * scale)
      borderTop = borderRight = borderBottom = borderLeft = v
    }
  } else {
    const v = Math.max(2, Math.round(c.borderWidth * scale))
    borderTop = borderRight = borderBottom = borderLeft = v
  }

  const inInset  = Math.round((template.innerBorder?.inset ?? 10) * scale)
  const inBw     = Math.max(1, Math.round((template.innerBorder?.width ?? 2) * scale))
  const rad      = c.borderRadius * scale

  // 1 — outer fill (nav border)
  ctx.fillStyle = isAbsolute ? template.border.color : c.borderColor
  rRect(ctx, 0, 0, W, H, rad); ctx.fill()

  // 2 — white label bg
  ctx.fillStyle = isAbsolute ? template.backgroundColor : c.backgroundColor
  ctx.fillRect(borderLeft, borderTop, W - borderLeft - borderRight, H - borderTop - borderBottom)

  // 3 — inner border
  if (c.showInnerBorder) {
    const ibTop = borderTop + inInset
    const ibRight = borderRight + inInset
    const ibBottom = borderBottom + inInset
    const ibLeft = borderLeft + inInset
    ctx.strokeStyle = isAbsolute && template.innerBorder ? template.innerBorder.color : c.innerBorderColor
    ctx.lineWidth = inBw
    // For standard rendering, rRect is used. For absolute with asymmetric borders, we can use strokeRect since radius is typically 0 or we handle it if needed.
    const innerRad = Math.max(0, rad - Math.max(ibTop, ibLeft))
    if (innerRad > 0) {
      rRect(ctx, ibLeft, ibTop, W - ibLeft - ibRight, H - ibTop - ibBottom, innerRad)
      ctx.stroke()
    } else {
      ctx.strokeRect(ibLeft, ibTop, W - ibLeft - ibRight, H - ibTop - ibBottom)
    }
  }

  // ── Auto Layout calculations ──────────────────────────────────────────
  let padding = 0, logoH = 0, logoW = 0, logoPad = 0, logoPosition = 'top-center'
  let tTop = 0, tH = 0, tLeft = 0, tW = 0
  let pnH = 0, descH = 0
  const hasCustomLogo  = !!(c.logo?.dataUrl || entry.logoDataUrl)
  
  if (!isAbsolute) {
    padding = borderTop + inInset + inBw + Math.round(4 * scale) // assumes symmetric for auto layout
    logoPosition   = c.logo?.position ?? template.defaultLogoPosition ?? 'top-center'
    logoPad        = Math.round((c.logo?.padding ?? 4) * scale)
    const lSizePct = c.logo?.sizePercent ?? 24
    logoH          = Math.round(Math.min(W, H) * lSizePct / 100)
    logoW          = hasCustomLogo ? logoH : Math.round(logoH * 3.4)

    const iW = W - padding * 2
    const iH = H - padding * 2
    const lBlockH = logoH + logoPad * 2
    const lBlockW = logoH + logoPad

    tTop = padding; tH = iH; tLeft = padding; tW = iW
    if (logoPosition.startsWith('top'))          { tTop = padding + lBlockH; tH = iH - lBlockH }
    else if (logoPosition.startsWith('bottom'))  { tH = iH - lBlockH }
    else if (logoPosition === 'middle-left')     { tLeft = padding + lBlockW; tW = iW - lBlockW }
    else if (logoPosition === 'middle-right')    { tW = iW - lBlockW }

    pnH   = Math.round(tH * 0.54)
    descH = Math.max(10, tH - pnH)
  }

  // 4 — Logo
  const lOpacity = c.logo?.opacity ?? 1
  ctx.globalAlpha = lOpacity

  const targetLogoW = isAbsolute && template.logoArea ? template.logoArea.width * pxScaleX : logoW
  const targetLogoH = isAbsolute && template.logoArea ? template.logoArea.height * pxScaleY : logoH
  const [lx, ly] = isAbsolute && template.logoArea 
    ? [template.logoArea.x * pxScaleX, template.logoArea.y * pxScaleY]
    : logoXY(logoPosition as any, logoPad + padding - Math.round(4 * scale), targetLogoW, targetLogoH, W, H)

  if (c.logo?.dataUrl) {
    try {
      const img = await loadImg(c.logo.dataUrl)
      ctx.drawImage(img, lx, ly, targetLogoW, targetLogoH)
    } catch { /* skip */ }
  } else {
    // TAFE text + wheat SVG
    const tFontSz = Math.round(targetLogoH * 0.72)
    const gap     = Math.round(targetLogoH * 0.08)
    const wH      = Math.round(targetLogoH * 0.90)
    const wW      = Math.round(wH * (120 / 160))

    ctx.font = `900 ${tFontSz}px "Arial Black",Arial,Impact`
    ctx.fillStyle = '#c62828'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    const tafeW   = ctx.measureText('TAFE').width
    const totalW  = tafeW + gap + wW

    const centerX = lx + targetLogoW / 2
    const startX = centerX - totalW / 2
    const cy = ly + targetLogoH / 2

    ctx.fillText('TAFE', startX, cy)
    try {
      const wImg = await loadImg(svgUrl(WHEAT_SVG))
      ctx.drawImage(wImg, startX + tafeW + gap, cy - wH / 2, wW, wH)
    } catch { /* skip */ }
  }

  ctx.globalAlpha = 1

  // 5 — Fonts
  const pnOvr = c.partNumberOverride
  const descOvr = c.descriptionOverride
  const pnField = template.fields.find(f => f.key === 'partNumber')
  const descField = template.fields.find(f => f.key === 'description')

  const pnFam    = isAbsolute ? (pnField?.fontFamily ?? 'Anton') : (pnOvr.fontFamily ?? 'Impact')
  const pnWt     = isAbsolute ? (pnField?.fontWeight ?? 'normal') : (pnOvr.fontWeight ?? '900')
  const pnCol    = isAbsolute ? (pnField?.color ?? '#2F2E97') : (pnOvr.color ?? '#1a237e')
  const pnMinFs  = Math.max(6, Math.round((pnOvr.minFontSize ?? 10) * scale))
  const pnMaxFs  = isAbsolute ? Math.round((pnField?.fontSize ?? 220) * pxScaleY) : Math.min(tW * 0.96, Math.round((pnOvr.maxFontSize ?? 120) * scale))
  
  const dFam    = isAbsolute ? (descField?.fontFamily ?? 'Anton') : (descOvr.fontFamily ?? 'Impact')
  const dWt     = isAbsolute ? (descField?.fontWeight ?? 'normal') : (descOvr.fontWeight ?? '900')
  const dCol    = isAbsolute ? (descField?.color ?? '#2F2E97') : (descOvr.color ?? '#1a237e')
  const dMinFs  = Math.max(6, Math.round((dOvr.minFontSize ?? 10) * scale))
  const dMaxFs  = isAbsolute ? Math.round((descField?.fontSize ?? 120) * pxScaleY) : Math.min(tW * 0.96, Math.round((dOvr.maxFontSize ?? 90) * scale))

  const pnTxt    = (entry.partNumber || 'PART-000000').toUpperCase()
  const dTxt    = (entry.description || 'DESCRIPTION').toUpperCase()

  const textPadH = isAbsolute ? 0 : Math.round(4 * scale)
  const textPadV = isAbsolute ? 0 : Math.round(3 * scale)

  const finalPnW = isAbsolute ? (pnField?.width ?? 0) * pxScaleX : tW - textPadH * 2
  const finalPnH = isAbsolute ? (pnField?.height ?? 0) * pxScaleY : pnH - textPadV * 2
  const pnFs     = fitFs(ctx, pnTxt, `${pnWt} SIZE px "${pnFam}",Impact,Arial`, finalPnW, finalPnH, pnMaxFs, pnMinFs)

  const finalDescW = isAbsolute ? (descField?.width ?? 0) * pxScaleX : tW - textPadH * 2
  const finalDescH = isAbsolute ? (descField?.height ?? 0) * pxScaleY : descH - textPadV * 2
  const dFs     = fitFs(ctx, dTxt, `${dWt} SIZE px "${dFam}",Impact,Arial`, finalDescW, finalDescH, dMaxFs, dMinFs)

  // 6 — Draw Part Number
  ctx.font = `${pnWt} ${pnFs}px "${pnFam}",Impact,Arial`
  ctx.fillStyle = pnCol
  ctx.textBaseline = 'middle'
  if (isAbsolute && pnField?.textAlign === 'center') {
    ctx.textAlign = 'center'
    ctx.fillText(pnTxt, (pnField.x + pnField.width / 2) * pxScaleX, (pnField.y + pnField.height / 2) * pxScaleY)
  } else {
    ctx.textAlign = 'left'
    ctx.fillText(pnTxt, tLeft + textPadH, tTop + pnH / 2)
  }

  // 7 — Draw Description
  ctx.font = `${dWt} ${dFs}px "${dFam}",Impact,Arial`
  ctx.fillStyle = dCol
  ctx.textBaseline = 'middle'
  if (isAbsolute && descField?.textAlign === 'center') {
    ctx.textAlign = 'center'
    ctx.fillText(dTxt, (descField.x + descField.width / 2) * pxScaleX, (descField.y + descField.height / 2) * pxScaleY)
  } else {
    ctx.textAlign = 'left'
    ctx.fillText(dTxt, tLeft + textPadH, tTop + pnH + descH / 2)
  }

  return canvas
}
