/**
 * Path joining utility for browser context (window.api.file paths).
 * Uses the Windows path separator since this is an Electron Windows app.
 */
export function join(...parts: string[]): string {
  return parts
    .filter(Boolean)
    .join('\\')
    .replace(/[/\\]+/g, '\\')
}
