// ─── Label Entry Types ───────────────────────────────────────────────────────

export type LabelStatus = 'pending' | 'generating' | 'done' | 'error'

export interface LabelEntry {
  id: string
  partNumber: string
  description: string
  logoPath?: string
  logoDataUrl?: string       // cached base64 after file read
  // State
  status: LabelStatus
  errorMessage?: string
  previewDataUrl?: string    // low-res preview for grid display
  exportDataUrl?: string     // high-res PNG for export
  // Metadata
  createdAt: number
  updatedAt: number
}

export interface ParsedBlock {
  partNumber: string
  description: string
  rawText: string
  lineIndex: number
}

export interface ParseResult {
  entries: LabelEntry[]
  skipped: number
  errors: string[]
  totalLines: number
}
