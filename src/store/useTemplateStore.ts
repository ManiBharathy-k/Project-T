import { create } from 'zustand'
import type { TemplateDefinition } from '../types/template'
import { templateRegistry } from '../templates/registry'

interface TemplateState {
  templates: TemplateDefinition[]
  selectedTemplateId: string
  selectedTemplate: TemplateDefinition | null

  // Actions
  selectTemplate: (id: string) => void
  registerCustomTemplate: (template: TemplateDefinition) => void
  removeCustomTemplate: (id: string) => void
}

export const useTemplateStore = create<TemplateState>((set, get) => ({
  templates: templateRegistry.getAll(),
  selectedTemplateId: 'tafe-spare-part-label',
  selectedTemplate: templateRegistry.get('tafe-spare-part-label') ?? null,

  selectTemplate: (id) => {
    const template = templateRegistry.get(id)
    if (!template) return
    set({ selectedTemplateId: id, selectedTemplate: template })
  },

  registerCustomTemplate: (template) => {
    templateRegistry.register(template)
    set({ templates: templateRegistry.getAll() })
  },

  removeCustomTemplate: (id) => {
    templateRegistry.unregister(id)
    const { selectedTemplateId } = get()
    if (selectedTemplateId === id) {
      const first = templateRegistry.getAll()[0]
      set({
        templates: templateRegistry.getAll(),
        selectedTemplateId: first?.id ?? '',
        selectedTemplate: first ?? null,
      })
    } else {
      set({ templates: templateRegistry.getAll() })
    }
  },
}))
