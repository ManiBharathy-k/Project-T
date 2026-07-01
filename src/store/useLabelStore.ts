import { create } from 'zustand'
import type { LabelEntry, ParseResult } from '../types/label'

interface LabelState {
  entries: LabelEntry[]
  selectedIds: Set<string>
  lastParseResult: ParseResult | null

  // Computed
  totalCount: number
  selectedCount: number

  // Actions
  setEntries: (entries: LabelEntry[]) => void
  appendEntries: (entries: LabelEntry[]) => void
  updateEntry: (id: string, patch: Partial<LabelEntry>) => void
  removeEntry: (id: string) => void
  removeSelected: () => void
  clearAll: () => void

  // Selection
  selectEntry: (id: string) => void
  deselectEntry: (id: string) => void
  toggleEntry: (id: string) => void
  selectAll: () => void
  deselectAll: () => void

  // Parse result tracking
  setLastParseResult: (result: ParseResult) => void

  // Status helpers
  setEntryStatus: (id: string, status: LabelEntry['status'], error?: string) => void
  setEntryPreview: (id: string, dataUrl: string) => void
  resetAllStatuses: () => void
}

export const useLabelStore = create<LabelState>((set, get) => ({
  entries: [],
  selectedIds: new Set(),
  lastParseResult: null,
  totalCount: 0,
  selectedCount: 0,

  setEntries: (entries) =>
    set({ entries, totalCount: entries.length, selectedIds: new Set(), selectedCount: 0 }),

  appendEntries: (newEntries) =>
    set((s) => {
      const merged = [...s.entries, ...newEntries]
      return { entries: merged, totalCount: merged.length }
    }),

  updateEntry: (id, patch) =>
    set((s) => ({
      entries: s.entries.map(e => e.id === id ? { ...e, ...patch, updatedAt: Date.now() } : e),
    })),

  removeEntry: (id) =>
    set((s) => {
      const entries = s.entries.filter(e => e.id !== id)
      const selectedIds = new Set(s.selectedIds)
      selectedIds.delete(id)
      return { entries, totalCount: entries.length, selectedIds, selectedCount: selectedIds.size }
    }),

  removeSelected: () =>
    set((s) => {
      const entries = s.entries.filter(e => !s.selectedIds.has(e.id))
      return { entries, totalCount: entries.length, selectedIds: new Set(), selectedCount: 0 }
    }),

  clearAll: () =>
    set({ entries: [], totalCount: 0, selectedIds: new Set(), selectedCount: 0, lastParseResult: null }),

  selectEntry: (id) =>
    set((s) => {
      const selectedIds = new Set(s.selectedIds)
      selectedIds.add(id)
      return { selectedIds, selectedCount: selectedIds.size }
    }),

  deselectEntry: (id) =>
    set((s) => {
      const selectedIds = new Set(s.selectedIds)
      selectedIds.delete(id)
      return { selectedIds, selectedCount: selectedIds.size }
    }),

  toggleEntry: (id) => {
    const { selectedIds } = get()
    if (selectedIds.has(id)) get().deselectEntry(id)
    else get().selectEntry(id)
  },

  selectAll: () =>
    set((s) => {
      const selectedIds = new Set(s.entries.map(e => e.id))
      return { selectedIds, selectedCount: selectedIds.size }
    }),

  deselectAll: () => set({ selectedIds: new Set(), selectedCount: 0 }),

  setLastParseResult: (result) => set({ lastParseResult: result }),

  setEntryStatus: (id, status, error) =>
    set((s) => ({
      entries: s.entries.map(e =>
        e.id === id ? { ...e, status, errorMessage: error, updatedAt: Date.now() } : e
      ),
    })),

  setEntryPreview: (id, dataUrl) =>
    set((s) => ({
      entries: s.entries.map(e =>
        e.id === id ? { ...e, previewDataUrl: dataUrl, updatedAt: Date.now() } : e
      ),
    })),

  resetAllStatuses: () =>
    set((s) => ({
      entries: s.entries.map(e => ({ ...e, status: 'pending' as const, errorMessage: undefined })),
    })),
}))
