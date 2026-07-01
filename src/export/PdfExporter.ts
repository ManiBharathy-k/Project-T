import jsPDF from 'jspdf'
import { captureElement, dataUrlToBase64 } from './PngExporter'
import type { ExportDPI } from '../types/export'
import { mmToPx } from '../utils/dpi'

export interface PdfExportOptions {
  dpi: ExportDPI
  pageSize?: 'A4' | 'Letter'
  orientation?: 'portrait' | 'landscape'
  labelsPerRow?: number
  margin?: number            // mm
  backgroundColor?: string
}

export interface PdfLabelData {
  dataUrl: string
  widthMm: number
  heightMm: number
  partNumber: string
  description: string
}

/**
 * Generates a multi-page or single-page PDF from an array of label elements.
 * Returns the PDF as a base64 string for saving via IPC.
 */
export async function generatePDF(
  labels: PdfLabelData[],
  options: PdfExportOptions
): Promise<string> {
  const {
    dpi,
    pageSize = 'A4',
    orientation = 'portrait',
    labelsPerRow = 3,
    margin = 10,
  } = options

  // A4 dimensions in mm
  const PAGE_DIMS = {
    A4:     { w: 210, h: 297 },
    Letter: { w: 215.9, h: 279.4 },
  }
  const page = PAGE_DIMS[pageSize]
  const pdf = new jsPDF({ orientation, unit: 'mm', format: pageSize })

  const pageW = orientation === 'portrait' ? page.w : page.h
  const pageH = orientation === 'portrait' ? page.h : page.w
  const usableW = pageW - margin * 2
  const usableH = pageH - margin * 2

  const cellW = usableW / labelsPerRow

  let x = margin
  let y = margin
  let currentCol = 0
  let isFirstPage = true

  for (const label of labels) {
    const dataUrl = label.dataUrl

    // Check if label fits on current row
    const rowHeight = label.heightMm + 4  // 4mm gap

    if (!isFirstPage && y + rowHeight > pageH - margin) {
      pdf.addPage()
      x = margin
      y = margin
      currentCol = 0
    }

    if (currentCol >= labelsPerRow) {
      currentCol = 0
      x = margin
      y += rowHeight
    }

    pdf.addImage(dataUrl, 'PNG', x, y, label.widthMm, label.heightMm)

    currentCol++
    x += cellW
    isFirstPage = false

    if (currentCol >= labelsPerRow) {
      y += rowHeight
      x = margin
      currentCol = 0
    }
  }

  return pdf.output('datauristring').split(',')[1] ?? ''
}
