import { useCallback, useRef, useState } from 'react'
import { useExportStore } from '../store/useExportStore'
import { useLabelStore } from '../store/useLabelStore'
import { useTemplateStore } from '../store/useTemplateStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { useCustomizationStore } from '../store/useCustomizationStore'
import { renderLabelToCanvas } from '../export/LabelCanvasRenderer'
import { generatePDF } from '../export/PdfExporter'
import { generateZIPWithManifest } from '../export/ZipExporter'
import { formatPartNumberFilename, formatBatchFilename } from '../utils/format'
import { join } from '../utils/pathUtils'
import type { ExportSettings } from '../types/export'
import toast from 'react-hot-toast'

const CHUNK = 5

async function yieldUI() { return new Promise<void>(r => setTimeout(r, 0)) }

export function useExport() {
  const { createJob, updateJob, updateJobItem, setActiveJob } = useExportStore()
  const { entries } = useLabelStore()
  const { selectedTemplate } = useTemplateStore()
  const { defaultDpi, defaultFormat, openFolderAfterExport } = useSettingsStore()
  const [isExporting, setIsExporting] = useState(false)
  const cancelled = useRef(false)

  const startExport = useCallback(async (settings: Partial<ExportSettings> = {}) => {
    if (!selectedTemplate) { toast.error('Select a template first'); return }

    const { selectedIds } = useLabelStore.getState()
    const targetIds = selectedIds.size > 0 ? Array.from(selectedIds) : entries.map(e => e.id)
    if (targetIds.length === 0) { toast.error('No labels to export.'); return }

    const dirResult = await window.api.dialog.openDir()
    if (dirResult.canceled || !dirResult.filePaths[0]) return
    const outputDir = dirResult.filePaths[0]

    const finalSettings: ExportSettings = {
      format: defaultFormat, dpi: defaultDpi, quality: 0.95, outputDir, ...settings,
    }

    const job = createJob(targetIds, finalSettings)
    setActiveJob(job.id)
    setIsExporting(true)
    cancelled.current = false

    const targetEntries = entries.filter(e => targetIds.includes(e.id))
    const customization = useCustomizationStore.getState().customization
    const { format, dpi, quality } = finalSettings
    let processed = 0
    const total = targetEntries.length

    try {
      if (format === 'pdf') {
        // ── PDF ──────────────────────────────────────────────────────────────
        const pages: { dataUrl: string; widthMm: number; heightMm: number }[] = []
        await window.api.file.write('export_debug.log', `Starting PDF export. targetEntries: ${targetEntries.length}\n`)
        for (const entry of targetEntries) {
          if (cancelled.current) break
          const cvs = await renderLabelToCanvas(entry, selectedTemplate, customization, dpi as any)
          pages.push({ dataUrl: cvs.toDataURL('image/png', 1.0), widthMm: customization.widthMm, heightMm: customization.heightMm })
          updateJob(job.id, { progress: Math.round((++processed / total) * 100), processedCount: processed, status: 'running' })
          if (processed % CHUNK === 0) await yieldUI()
        }
        await window.api.file.write('export_debug.log', `Rendered ${pages.length} pages. Cancelled: ${cancelled.current}\n`)
        if (!cancelled.current && pages.length > 0) {
          const pdfBase64 = await generatePDF(
            pages.map(p => ({ dataUrl: p.dataUrl, widthMm: p.widthMm, heightMm: p.heightMm, partNumber: '', description: '' })),
            { dpi: dpi as any, pageSize: finalSettings.pdfPageSize ?? 'A4' }
          )
          const fp = join(outputDir, formatBatchFilename('labels', 'pdf'))
          await window.api.file.write('export_debug.log', `Generated PDF base64 length: ${pdfBase64.length}. Path: ${fp}\n`)
          await window.api.file.writeBinary(fp, pdfBase64)
          await window.api.file.write('export_debug.log', `Successfully wrote PDF to ${fp}\n`)
        }
      } else if (format === 'zip') {
        // ── ZIP ───────────────────────────────────────────────────────────────
        const zipEntries: { filename: string; dataUrl: string }[] = []
        for (const entry of targetEntries) {
          if (cancelled.current) break
          const cvs = await renderLabelToCanvas(entry, selectedTemplate, customization, dpi as any)
          zipEntries.push({ filename: formatPartNumberFilename(entry.partNumber, 'png'), dataUrl: cvs.toDataURL('image/png', 1.0) })
          updateJob(job.id, { progress: Math.round((++processed / total) * 100), processedCount: processed, status: 'running' })
          if (processed % CHUNK === 0) await yieldUI()
        }
        if (!cancelled.current && zipEntries.length > 0) {
          const zipB64 = await generateZIPWithManifest(zipEntries, { generatedAt: new Date().toISOString(), totalLabels: zipEntries.length, dpi, labels: zipEntries.map(e => ({ filename: e.filename })) })
          await window.api.file.writeBinary(join(outputDir, formatBatchFilename('labels', 'zip')), zipB64)
        }
      } else {
        // ── PNG / JPG ─────────────────────────────────────────────────────────
        for (let i = 0; i < targetEntries.length; i += CHUNK) {
          if (cancelled.current) break
          const chunk = targetEntries.slice(i, i + CHUNK)
          for (const entry of chunk) {
            if (cancelled.current) break
            try {
              const cvs = await renderLabelToCanvas(entry, selectedTemplate, customization, dpi as any)
              const mime = format === 'jpg' ? 'image/jpeg' : 'image/png'
              const dataUrl = cvs.toDataURL(mime, quality)
              const b64 = dataUrl.split(',')[1] ?? ''
              const fp = join(outputDir, formatPartNumberFilename(entry.partNumber, format))
              await window.api.file.writeBinary(fp, b64)
              updateJobItem(job.id, entry.id, { status: 'done', outputPath: fp })
            } catch (err) {
              updateJobItem(job.id, entry.id, { status: 'failed', error: String(err) })
            }
            updateJob(job.id, { progress: Math.round((++processed / total) * 100), processedCount: processed, status: 'running' })
          }
          await yieldUI()
        }
      }

      if (!cancelled.current) {
        updateJob(job.id, { status: 'done', progress: 100, completedAt: Date.now() })
        toast.success(`Export complete — ${targetEntries.length} labels`)
        if (openFolderAfterExport) await window.api.shell.openPath(outputDir)
      }
    } catch (err) {
      toast.error(`Export failed: ${String(err)}`)
      updateJob(job.id, { status: 'failed' })
      try { await window.api.file.write('export_error.log', String(err) + (err instanceof Error ? '\n' + err.stack : '')) } catch(e) {}
    } finally {
      setIsExporting(false)
    }
  }, [entries, selectedTemplate, defaultDpi, defaultFormat, openFolderAfterExport, createJob, updateJob, updateJobItem, setActiveJob])

  const cancelExport = useCallback(() => {
    cancelled.current = true
    setIsExporting(false)
    toast('Export cancelled', { icon: '⚠️' })
  }, [])

  return { startExport, cancelExport, isExporting }
}

