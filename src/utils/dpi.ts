/**
 * DPI and scale factor utilities for high-resolution label export.
 *
 * Baseline: browser renders at 96 PPI.
 * To export at 300 DPI, scale factor = 300 / 96 = 3.125
 * To export at 600 DPI, scale factor = 600 / 96 = 6.25
 */

export const BROWSER_PPI = 96

export function dpiToScale(dpi: number): number {
  return dpi / BROWSER_PPI
}

/**
 * Convert millimeters to pixels at a given DPI.
 */
export function mmToPx(mm: number, dpi: number): number {
  return Math.round((mm / 25.4) * dpi)
}

/**
 * Convert pixels (at 96ppi) to mm.
 */
export function pxToMm(px: number): number {
  return (px / BROWSER_PPI) * 25.4
}

/**
 * Returns the pixel dimensions for a template at the target DPI.
 */
export function getExportDimensions(widthMm: number, heightMm: number, dpi: number): { width: number; height: number } {
  return {
    width:  mmToPx(widthMm, dpi),
    height: mmToPx(heightMm, dpi),
  }
}

/**
 * Returns html2canvas scale factor needed to achieve the target DPI
 * given that the template is rendered at 96ppi in the DOM.
 */
export function getHtml2CanvasScale(targetDpi: number): number {
  return dpiToScale(targetDpi)
}
