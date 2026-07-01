import JSZip from 'jszip'
import { dataUrlToBlob } from './PngExporter'

export interface ZipEntry {
  filename: string
  dataUrl: string
}

/**
 * Packages multiple label image data URLs into a single ZIP blob.
 * Returns the ZIP as a base64 string for saving via IPC.
 */
export async function generateZIP(entries: ZipEntry[]): Promise<string> {
  const zip = new JSZip()
  const folder = zip.folder('labels')!

  await Promise.all(
    entries.map(async ({ filename, dataUrl }) => {
      const blob = await dataUrlToBlob(dataUrl)
      const arrayBuffer = await blob.arrayBuffer()
      folder.file(filename, arrayBuffer)
    })
  )

  const content = await zip.generateAsync({
    type: 'base64',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  })

  return content
}

/**
 * Adds a manifest JSON file to the ZIP listing all exported labels.
 */
export async function generateZIPWithManifest(
  entries: ZipEntry[],
  manifest: Record<string, unknown>
): Promise<string> {
  const zip = new JSZip()
  const folder = zip.folder('labels')!

  await Promise.all(
    entries.map(async ({ filename, dataUrl }) => {
      const blob = await dataUrlToBlob(dataUrl)
      const arrayBuffer = await blob.arrayBuffer()
      folder.file(filename, arrayBuffer)
    })
  )

  zip.file('manifest.json', JSON.stringify(manifest, null, 2))

  const content = await zip.generateAsync({
    type: 'base64',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  })

  return content
}
