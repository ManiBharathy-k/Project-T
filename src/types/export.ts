// ─── Export Types ────────────────────────────────────────────────────────────

export type ExportFormat = 'png' | 'jpg' | 'pdf' | 'zip'
export type ExportStatus = 'queued' | 'running' | 'done' | 'failed' | 'cancelled'
export type ExportDPI = 72 | 150 | 300 | 600

export interface ExportSettings {
  format: ExportFormat
  dpi: ExportDPI
  quality: number            // 0.0–1.0 for jpg
  outputDir: string
  pdfPageSize?: 'A4' | 'Letter' | 'auto'
  pdfOrientation?: 'portrait' | 'landscape'
  filenameTemplate?: string  // e.g. '{partNumber}' or '{partNumber}_{description}'
}

export interface ExportJobItem {
  labelId: string
  partNumber: string
  status: ExportStatus
  outputPath?: string
  error?: string
  durationMs?: number
}

export interface ExportJob {
  id: string
  labelIds: string[]
  items: ExportJobItem[]
  settings: ExportSettings
  status: ExportStatus
  progress: number           // 0–100
  processedCount: number
  totalCount: number
  startedAt?: number
  completedAt?: number
  errors: string[]
  outputDir: string
}

export interface ExportLogEntry {
  id: string
  jobId: string
  timestamp: number
  format: ExportFormat
  count: number
  outputDir: string
  durationMs: number
  status: ExportStatus
}
