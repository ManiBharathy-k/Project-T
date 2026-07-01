import { useCallback, useRef } from 'react'
import { captureElement } from '../export/PngExporter'
import type { ExportDPI } from '../types/export'

interface UseCanvasCaptureOptions {
  dpi?: ExportDPI
  backgroundColor?: string
}

export function useCanvasCapture(options: UseCanvasCaptureOptions = {}) {
  const { dpi = 300, backgroundColor } = options
  const pendingCaptures = useRef<Map<string, Promise<string>>>(new Map())

  const capture = useCallback(
    async (element: HTMLElement): Promise<string> => {
      return captureElement(element, { dpi, backgroundColor })
    },
    [dpi, backgroundColor]
  )

  const captureById = useCallback(
    async (id: string): Promise<string | null> => {
      const el = document.querySelector(`[data-label-id="${id}"]`) as HTMLElement | null
      if (!el) return null
      return captureElement(el, { dpi, backgroundColor })
    },
    [dpi, backgroundColor]
  )

  return { capture, captureById }
}
