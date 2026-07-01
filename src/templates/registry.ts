import type { TemplateDefinition } from '../types/template'
import { tafeSparePartLabel } from './definitions/tafe-spare-part-label'
import { tafeCompact96x62 } from './definitions/tafe-compact-96x62'
import { tafePlateV2 } from './definitions/tafe-plate-v2'

class TemplateRegistry {
  private templates: Map<string, TemplateDefinition> = new Map()

  constructor() {
    this.register(tafeSparePartLabel)
    this.register(tafeCompact96x62)
    this.register(tafePlateV2)
  }

  register(template: TemplateDefinition): void {
    this.templates.set(template.id, template)
  }

  unregister(id: string): void {
    this.templates.delete(id)
  }

  get(id: string): TemplateDefinition | undefined {
    return this.templates.get(id)
  }

  getAll(): TemplateDefinition[] {
    return Array.from(this.templates.values())
  }

  getByCategory(category: TemplateDefinition['category']): TemplateDefinition[] {
    return this.getAll().filter(t => t.category === category)
  }

  has(id: string): boolean {
    return this.templates.has(id)
  }
}

// Singleton
export const templateRegistry = new TemplateRegistry()
