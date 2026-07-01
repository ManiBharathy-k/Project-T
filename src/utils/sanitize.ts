/**
 * Sanitizes user input to prevent XSS and malformed data.
 */

const DANGEROUS_PATTERNS = [
  /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
  /<[^>]*on\w+\s*=[\s\S]*?>/gi,
  /javascript:/gi,
  /data:text\/html/gi,
]

export function sanitizeText(input: string): string {
  if (typeof input !== 'string') return ''

  let clean = input
    .trim()
    .replace(/\r\n/g, '\n')   // Normalize line endings
    .replace(/\r/g, '\n')

  // Remove dangerous patterns
  for (const pattern of DANGEROUS_PATTERNS) {
    clean = clean.replace(pattern, '')
  }

  // Limit length
  return clean.slice(0, 10_000)
}

export function sanitizePartNumber(input: string): string {
  return sanitizeText(input)
    .replace(/[^\w\-./\s]/g, '')  // Allow alphanumeric, dash, dot, slash, space
    .slice(0, 50)
    .trim()
}

export function sanitizeDescription(input: string): string {
  return sanitizeText(input)
    .replace(/[^\w\-./\s,()[\]&+%#@]/g, '')
    .slice(0, 200)
    .trim()
}

export function sanitizeFilePath(input: string): string {
  // Basic path traversal prevention
  return input.replace(/\.\.[/\\]/g, '').replace(/[<>"|?*]/g, '')
}
