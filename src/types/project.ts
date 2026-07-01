// ─── Project Types ───────────────────────────────────────────────────────────

import type { LabelEntry } from './label'
import type { ExportSettings } from './export'

export interface ProjectSettings {
  defaultTemplateId: string
  defaultExportSettings: ExportSettings
  defaultLogoPath?: string
}

export interface Project {
  id: string
  name: string
  version: string            // schema version for migrations
  createdAt: number
  updatedAt: number
  filePath?: string
  settings: ProjectSettings
  entries: LabelEntry[]
}

export interface RecentProject {
  id: string
  name: string
  filePath: string
  updatedAt: number
}
