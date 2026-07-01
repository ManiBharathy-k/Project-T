/**
 * Auto-scales font size so text fits within a container.
 * Returns the optimal font size in px.
 */
export function fitTextToBox(
  text: string,
  containerWidth: number,
  containerHeight: number,
  options: {
    fontFamily?: string
    fontWeight?: string
    minFontSize?: number
    maxFontSize?: number
    lineHeight?: number
  } = {}
): number {
  const {
    fontFamily = 'Roboto',
    fontWeight = 'bold',
    minFontSize = 8,
    maxFontSize = 120,
    lineHeight = 1.2,
  } = options

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!

  let low = minFontSize
  let high = maxFontSize
  let result = minFontSize

  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    ctx.font = `${fontWeight} ${mid}px "${fontFamily}"`
    const measured = ctx.measureText(text)
    const textWidth = measured.width
    const textHeight = mid * lineHeight

    if (textWidth <= containerWidth && textHeight <= containerHeight) {
      result = mid
      low = mid + 1
    } else {
      high = mid - 1
    }
  }

  return result
}

/**
 * Truncates text with ellipsis to fit within pixel width at given font size.
 */
export function truncateToFit(
  text: string,
  maxWidth: number,
  fontSize: number,
  fontFamily = 'Roboto',
  fontWeight = 'normal'
): string {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  ctx.font = `${fontWeight} ${fontSize}px "${fontFamily}"`

  if (ctx.measureText(text).width <= maxWidth) return text

  let truncated = text
  while (truncated.length > 0 && ctx.measureText(truncated + '…').width > maxWidth) {
    truncated = truncated.slice(0, -1)
  }
  return truncated + '…'
}
