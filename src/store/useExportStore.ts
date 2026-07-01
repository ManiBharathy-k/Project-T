import { create } from 'zustand'
import type { ExportJob, ExportSettings, ExportJobItem, ExportDPI, ExportFormat } from '../types/export'
import { generateId } from '../utils/format'

interface ExportState {
  jobs: ExportJob[]
  activeJobId: string | null
  defaultSettings: ExportSettings

  // Computed
  activeJob: ExportJob | null
  isExporting: boolean

  // Actions
  createJob: (labelIds: string[], settings: ExportSettings) => ExportJob
  updateJob: (id: string, patch: Partial<ExportJob>) => void
  updateJobItem: (jobId: string, labelId: string, patch: Partial<ExportJobItem>) => void
  setActiveJob: (id: string | null) => void
  cancelJob: (id: string) => void
  clearCompletedJobs: () => void
  updateDefaultSettings: (patch: Partial<ExportSettings>) => void
}

const DEFAULT_SETTINGS: ExportSettings = {
  format: 'png',
  dpi: 300,
  quality: 0.95,
  outputDir: '',
  pdfPageSize: 'A4',
  pdfOrientation: 'portrait',
  filenameTemplate: '{partNumber}',
}

export const useExportStore = create<ExportState>((set, get) => ({
  jobs: [],
  activeJobId: null,
  defaultSettings: DEFAULT_SETTINGS,
  activeJob: null,
  isExporting: false,

  createJob: (labelIds, settings) => {
    const job: ExportJob = {
      id: generateId(),
      labelIds,
      items: labelIds.map(id => ({
        labelId: id,
        partNumber: '',
        status: 'queued',
      })),
      settings,
      status: 'queued',
      progress: 0,
      processedCount: 0,
      totalCount: labelIds.length,
      errors: [],
      outputDir: settings.outputDir,
    }
    set(s => ({ jobs: [...s.jobs, job] }))
    return job
  },

  updateJob: (id, patch) =>
    set(s => {
      const jobs = s.jobs.map(j => j.id === id ? { ...j, ...patch } : j)
      const activeJob = s.activeJobId ? jobs.find(j => j.id === s.activeJobId) ?? null : null
      const isExporting = activeJob?.status === 'running'
      return { jobs, activeJob, isExporting }
    }),

  updateJobItem: (jobId, labelId, patch) =>
    set(s => ({
      jobs: s.jobs.map(j =>
        j.id === jobId
          ? { ...j, items: j.items.map(i => i.labelId === labelId ? { ...i, ...patch } : i) }
          : j
      ),
    })),

  setActiveJob: (id) =>
    set(s => {
      const activeJob = id ? s.jobs.find(j => j.id === id) ?? null : null
      return { activeJobId: id, activeJob, isExporting: activeJob?.status === 'running' }
    }),

  cancelJob: (id) =>
    set(s => {
      const jobs = s.jobs.map(j => j.id === id && j.status === 'running' ? { ...j, status: 'cancelled' as const } : j)
      return { jobs, isExporting: false }
    }),

  clearCompletedJobs: () =>
    set(s => ({
      jobs: s.jobs.filter(j => j.status === 'running' || j.status === 'queued'),
    })),

  updateDefaultSettings: (patch) =>
    set(s => ({ defaultSettings: { ...s.defaultSettings, ...patch } })),
}))
