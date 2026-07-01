import html2canvas from 'html2canvas'
import { getHtml2CanvasScale } from '../utils/dpi'
import type { ExportDPI } from '../types/export'

export interface CaptureOptions {
  dpi: ExportDPI
  backgroundColor?: string
  useCORS?: boolean
  quality?: number
}

/**
 * Captures a DOM element as a high-resolution canvas.
 * Returns base64 PNG data URL.
 */
export async function captureElement(
  element: HTMLElement,
  options: CaptureOptions
): Promise<string> {
  const scale = getHtml2CanvasScale(options.dpi)

  const canvas = await html2canvas(element, {
    scale,
    useCORS: options.useCORS ?? true,
    allowTaint: false,
    backgroundColor: options.backgroundColor ?? null,
    logging: false,
    removeContainer: true,
    imageTimeout: 15_000,
    onclone: (doc) => {
      // Ensure all fonts are loaded in the cloned document
      doc.fonts?.ready
    },
  })

  return canvas.toDataURL('image/png', 1.0)
}

/**
 * Captures a DOM element as a JPEG base64 data URL.
 */
export async function captureElementAsJpeg(
  element: HTMLElement,
  options: CaptureOptions
): Promise<string> {
  const scale = getHtml2CanvasScale(options.dpi)

  const canvas = await html2canvas(element, {
    scale,
    useCORS: options.useCORS ?? true,
    allowTaint: false,
    backgroundColor: options.backgroundColor ?? '#ffffff',
    logging: false,
    removeContainer: true,
    imageTimeout: 15_000,
  })

  return canvas.toDataURL('image/jpeg', options.quality ?? 0.95)
}

/**
 * Strips the data URL prefix and returns raw base64.
 */
export function dataUrlToBase64(dataUrl: string): string {
  return dataUrl.split(',')[1] ?? ''
}

/**
 * Converts data URL to Blob for use with JSZip.
 */
export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl)
  return res.blob()
}
