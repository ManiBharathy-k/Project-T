// ─── Template Types ──────────────────────────────────────────────────────────

export type FieldType = 'text' | 'image'
export type FontWeight = 'normal' | 'bold' | '300' | '500' | '600' | '700' | '800' | '900'
export type TextAlign = 'left' | 'center' | 'right'
export type BorderStyle = 'solid' | 'double' | 'dashed' | 'none'
export type TemplateCategory = 'industrial' | 'spare-part' | 'machinery' | 'compact'
export type DPI = 72 | 96 | 150 | 300 | 600

export interface TemplateField {
  key: string
  label: string
  type: FieldType
  placeholder?: string
  maxLength?: number
  // Typography
  fontFamily?: string
  fontSize?: number          // px at 96dpi
  fontWeight?: FontWeight
  fontStyle?: 'normal' | 'italic'
  color?: string
  letterSpacing?: string
  lineHeight?: number
  textAlign?: TextAlign
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize'
  autoScale?: boolean        // shrink font if text overflows
  // Layout (all in % of template dimensions)
  x: number
  y: number
  width: number
  height: number
  paddingX?: number
  paddingY?: number
  // Image-specific
  objectFit?: 'contain' | 'cover' | 'fill'
}

export interface TemplateBorder {
  color: string
  width: number | [number, number, number, number] // CSS-like order: top, right, bottom, left
  style: BorderStyle
  radius?: number
}

export interface TemplateDivider {
  x: number
  y: number
  width: number
  height: number
  color: string
}

export interface TemplateDefinition {
  id: string
  name: string
  description: string
  category: TemplateCategory
  // Physical dimensions in mm
  widthMm: number
  heightMm: number
  // Render dimensions in px at 96dpi (will be scaled for export)
  widthPx: number
  heightPx: number
  layoutType?: 'auto' | 'absolute'
  logoArea?: { x: number; y: number; width: number; height: number }
  // Styling
  backgroundColor: string
  border: TemplateBorder
  innerBorder?: TemplateBorder & { inset: number | [number, number, number, number] }
  dividers?: TemplateDivider[]
  // Fields
  fields: TemplateField[]
  // Metadata
  thumbnail?: string         // Base64 preview image
  version: string
  tags: string[]
  defaultLogoPosition?: 'top-left' | 'top-center' | 'top-right' | 'middle-left' | 'middle-center' | 'middle-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
}
