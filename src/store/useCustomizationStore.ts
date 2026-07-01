import { create } from 'zustand'

export type LogoPosition =
  | 'top-left' | 'top-center' | 'top-right'
  | 'middle-left' | 'middle-center' | 'middle-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right'

export interface LogoSettings {
  dataUrl: string        // base64 image
  fileName: string
  position: LogoPosition
  sizePercent: number    // 5–50 (% of label shorter dimension)
  opacity: number        // 0–1
  padding: number        // px inset from edge
}

export interface TextFieldOverride {
  fontFamily: string
  fontSize: number       // px at 96dpi
  fontWeight: 'normal' | 'bold' | '500' | '600' | '700'
  color: string
  textTransform: 'none' | 'uppercase' | 'lowercase'
  letterSpacing: string
  autoScale: boolean
  minFontSize: number
  maxFontSize: number
}

export interface LabelCustomization {
  // Canvas
  widthMm: number
  heightMm: number
  backgroundColor: string
  // Border
  borderColor: string
  borderWidth: number
  borderStyle: 'solid' | 'double' | 'dashed' | 'none'
  borderRadius: number
  // Inner border
  showInnerBorder: boolean
  innerBorderColor: string
  // Divider
  showDivider: boolean
  dividerColor: string
  dividerPosition: number    // % from top (0–100)
  // Logo
  logo: LogoSettings | null
  // Text fields
  partNumberOverride: Partial<TextFieldOverride>
  descriptionOverride: Partial<TextFieldOverride>
  // Header text
  headerText: string
  showHeader: boolean
  headerColor: string
}

interface CustomizationState {
  customization: LabelCustomization
  isCustomized: boolean   // track if user changed anything

  update: (patch: Partial<LabelCustomization>) => void
  updateLogo: (logo: LogoSettings | null) => void
  updateLogoSettings: (patch: Partial<LogoSettings>) => void
  updatePartNumber: (patch: Partial<TextFieldOverride>) => void
  updateDescription: (patch: Partial<TextFieldOverride>) => void
  reset: () => void
  applyToTemplate: (templateId: string) => void
}

export const DEFAULT_CUSTOMIZATION: LabelCustomization = {
  widthMm: 150,
  heightMm: 100,
  backgroundColor: '#FFFFFF',
  borderColor: '#283593',
  borderWidth: 14,
  borderStyle: 'solid',
  borderRadius: 6,
  showInnerBorder: true,
  innerBorderColor: '#03a9f4',
  showDivider: false,
  dividerColor: '#cccccc',
  dividerPosition: 30,
  logo: null,
  partNumberOverride: {
    fontFamily: 'Impact',
    fontSize: 72,
    fontWeight: '900',
    color: '#1a237e',
    textTransform: 'uppercase',
    letterSpacing: '0',
    autoScale: true,
    minFontSize: 10,
    maxFontSize: 160,
  },
  descriptionOverride: {
    fontFamily: 'Impact',
    fontSize: 54,
    fontWeight: '900',
    color: '#1a237e',
    textTransform: 'uppercase',
    letterSpacing: '0',
    autoScale: true,
    minFontSize: 10,
    maxFontSize: 120,
  },
  headerText: '',
  showHeader: false,
  headerColor: '#8b949e',
}

export const useCustomizationStore = create<CustomizationState>((set, get) => ({
  customization: { ...DEFAULT_CUSTOMIZATION },
  isCustomized: false,

  update: (patch) =>
    set(s => ({ customization: { ...s.customization, ...patch }, isCustomized: true })),

  updateLogo: (logo) =>
    set(s => ({ customization: { ...s.customization, logo }, isCustomized: true })),

  updateLogoSettings: (patch) =>
    set(s => {
      if (!s.customization.logo) return s
      return {
        customization: {
          ...s.customization,
          logo: { ...s.customization.logo, ...patch },
        },
        isCustomized: true,
      }
    }),

  updatePartNumber: (patch) =>
    set(s => ({
      customization: {
        ...s.customization,
        partNumberOverride: { ...s.customization.partNumberOverride, ...patch },
      },
      isCustomized: true,
    })),

  updateDescription: (patch) =>
    set(s => ({
      customization: {
        ...s.customization,
        descriptionOverride: { ...s.customization.descriptionOverride, ...patch },
      },
      isCustomized: true,
    })),

  reset: () => set({ customization: { ...DEFAULT_CUSTOMIZATION }, isCustomized: false }),

  applyToTemplate: (_templateId) => {
    // Future: save customization as a new template variant
  },
}))
