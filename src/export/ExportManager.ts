import { captureElement, captureElementAsJpeg, dataUrlToBase64 } from './PngExporter'
import { generatePDF } from './PdfExporter'
import { generateZIPWithManifest } from './ZipExporter'
import type { ExportJob, ExportJobItem, ExportSettings } from '../types/export'
import type { LabelEntry } from '../types/label'
import type { TemplateDefinition } from '../types/template'
import { formatPartNumberFilename, formatBatchFilename, formatTimestamp } from '../utils/format'
import { join } from '../utils/pathUtils'

export interface ExportContext {
  job: ExportJob
  entries: LabelEntry[]
  template: TemplateDefinition
  getRenderElement: (entry: LabelEntry) => HTMLElement | null | Promise<HTMLElement | null>
  onProgress: (processed: number, total: number, currentItem?: ExportJobItem) => void
  onError: (labelId: string, error: string) => void
  onComplete: (outputPath: string) => void
}

const CHUNK_SIZE = 10  // Process N labels between yielding to UI

async function yieldToUI(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 0))
}

export class ExportManager {
  private cancelled = false

  cancel(): void {
    this.cancelled = true
  }

  async run(ctx: ExportContext): Promise<void> {
    this.cancelled = false
    const { job, entries, template, settings } = { ...ctx, settings: ctx.job.settings }
    const { format, dpi, quality, outputDir } = settings

    const targetEntries = entries.filter(e => job.labelIds.includes(e.id))
    const total = targetEntries.length

    if (format === 'png' || format === 'jpg') {
      await this.exportIndividual(ctx, targetEntries, format, dpi, quality ?? 0.95, outputDir, total)
    } else if (format === 'pdf') {
      await this.exportPDF(ctx, targetEntries, dpi, outputDir, template, total)
    } else if (format === 'zip') {
      await this.exportZIP(ctx, targetEntries, dpi, outputDir, total)
    }
  }

  private async exportIndividual(
    ctx: ExportContext,
    entries: LabelEntry[],
    format: 'png' | 'jpg',
    dpi: number,
    quality: number,
    outputDir: string,
    total: number
  ): Promise<void> {
    let processed = 0
    const ext = format

    for (let i = 0; i < entries.length; i += CHUNK_SIZE) {
      if (this.cancelled) break
      const chunk = entries.slice(i, i + CHUNK_SIZE)

      for (const entry of chunk) {
        if (this.cancelled) break
        const el = await ctx.getRenderElement(entry)
        if (!el) {
          ctx.onError(entry.id, 'Render element not found')
          processed++
          continue
        }

        try {
          const dataUrl = format === 'jpg'
            ? await captureElementAsJpeg(el, { dpi: dpi as any, quality, backgroundColor: '#ffffff' })
            : await captureElement(el, { dpi: dpi as any })

          const filename = formatPartNumberFilename(entry.partNumber, ext)
          const filePath = join(outputDir, filename)
          const base64 = dataUrlToBase64(dataUrl)

          await window.api.file.writeBinary(filePath, base64)
          ctx.onProgress(++processed, total, { labelId: entry.id, partNumber: entry.partNumber, status: 'done', outputPath: filePath })
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err)
          ctx.onError(entry.id, msg)
          processed++
        }
      }

      // Yield after each chunk to keep UI responsive
      await yieldToUI()
      ctx.onProgress(processed, total)
    }

    if (!this.cancelled) ctx.onComplete(outputDir)
  }

  private async exportPDF(
    ctx: ExportContext,
    entries: LabelEntry[],
    dpi: number,
    outputDir: string,
    template: TemplateDefinition,
    total: number
  ): Promise<void> {
    const labelData = []
    let processed = 0

    for (const entry of entries) {
      if (this.cancelled) break
      const el = await ctx.getRenderElement(entry)
      if (!el) { ctx.onError(entry.id, 'Render element not found'); continue }
      labelData.push({ element: el, widthMm: template.widthMm, heightMm: template.heightMm, partNumber: entry.partNumber, description: entry.description })
      ctx.onProgress(++processed, total)
      if (processed % CHUNK_SIZE === 0) await yieldToUI()
    }

    if (!this.cancelled && labelData.length > 0) {
      try {
        const pdfBase64 = await generatePDF(labelData, { dpi: dpi as any, pageSize: ctx.job.settings.pdfPageSize ?? 'A4' })
        const filename = formatBatchFilename('labels', 'pdf')
        const filePath = join(outputDir, filename)
        await window.api.file.writeBinary(filePath, pdfBase64)
        ctx.onComplete(filePath)
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        ctx.onError('pdf', msg)
      }
    }
  }

  private async exportZIP(
    ctx: ExportContext,
    entries: LabelEntry[],
    dpi: number,
    outputDir: string,
    total: number
  ): Promise<void> {
    const zipEntries: { filename: string; dataUrl: string }[] = []
    let processed = 0

    for (let i = 0; i < entries.length; i += CHUNK_SIZE) {
      if (this.cancelled) break
      const chunk = entries.slice(i, i + CHUNK_SIZE)

      for (const entry of chunk) {
        if (this.cancelled) break
        const el = await ctx.getRenderElement(entry)
        if (!el) { ctx.onError(entry.id, 'Render element not found'); processed++; continue }
        try {
          const dataUrl = await captureElement(el, { dpi: dpi as any })
          zipEntries.push({ filename: formatPartNumberFilename(entry.partNumber, 'png'), dataUrl })
          ctx.onProgress(++processed, total)
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err)
          ctx.onError(entry.id, msg)
          processed++
        }
      }

      await yieldToUI()
    }

    if (!this.cancelled && zipEntries.length > 0) {
      const manifest = {
        generatedAt: new Date().toISOString(),
        totalLabels: zipEntries.length,
        dpi,
        labels: zipEntries.map(e => ({ filename: e.filename })),
      }
      const zipBase64 = await generateZIPWithManifest(zipEntries, manifest)
      const filename = formatBatchFilename('labels', 'zip')
      const filePath = join(outputDir, filename)
      await window.api.file.writeBinary(filePath, zipBase64)
      ctx.onComplete(filePath)
    }
  }
}

export const exportManager = new ExportManager()
