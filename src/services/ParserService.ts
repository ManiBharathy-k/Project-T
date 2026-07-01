import type { LabelEntry, ParseResult } from '../types/label'
import { sanitizePartNumber, sanitizeDescription } from '../utils/sanitize'
import { generateId } from '../utils/format'

/**
 * Parses the industrial label bulk-input format:
 *
 * 1347c00701
 * GEAR SHIFT ARM
 *
 * 1547c03101
 * ARM GEAR SHIFT-CM
 *
 * Rules:
 *  - Block delimiter: one or more blank lines
 *  - First non-empty line in block = part number
 *  - Second non-empty line = description
 *  - Additional lines are ignored (future: additional fields)
 *  - Invalid/incomplete blocks are skipped and counted
 */
export class ParserService {
  parse(rawText: string): ParseResult {
    if (!rawText || typeof rawText !== 'string') {
      return { entries: [], skipped: 0, errors: [], totalLines: 0 }
    }

    const normalized = rawText
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')

    const totalLines = normalized.split('\n').length

    // Split into blocks by one or more blank lines
    const blocks = normalized
      .split(/\n\s*\n+/)
      .map(b => b.trim())
      .filter(b => b.length > 0)

    const entries: LabelEntry[] = []
    let skipped = 0
    const errors: string[] = []

    for (const block of blocks) {
      const lines = block
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0)

      if (lines.length < 2) {
        skipped++
        if (lines.length === 1) {
          errors.push(`Incomplete block (missing description): "${lines[0]}"`)
        }
        continue
      }

      const rawPartNumber = lines[0]
      const rawDescription = lines[1]

      const partNumber = sanitizePartNumber(rawPartNumber)
      const description = sanitizeDescription(rawDescription)

      if (!partNumber) {
        skipped++
        errors.push(`Invalid part number in block: "${rawPartNumber}"`)
        continue
      }

      if (!description) {
        skipped++
        errors.push(`Invalid description in block: "${rawDescription}"`)
        continue
      }

      const now = Date.now()
      entries.push({
        id: generateId(),
        partNumber,
        description,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      })
    }

    return { entries, skipped, errors, totalLines }
  }

  /**
   * Parses a CSV format: partNumber,description
   */
  parseCSV(csvText: string): ParseResult {
    const normalized = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    const totalLines = normalized.split('\n').length
    const lines = normalized.split('\n').map(l => l.trim()).filter(l => l.length > 0)

    const entries: LabelEntry[] = []
    let skipped = 0
    const errors: string[] = []

    // Skip header row if it looks like a header
    const startIdx = lines[0]?.toLowerCase().includes('part') ? 1 : 0

    for (let i = startIdx; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim().replace(/^["']|["']$/g, ''))
      if (parts.length < 2) {
        skipped++
        errors.push(`Invalid CSV row at line ${i + 1}: "${lines[i]}"`)
        continue
      }

      const partNumber = sanitizePartNumber(parts[0])
      const description = sanitizeDescription(parts[1])

      if (!partNumber || !description) {
        skipped++
        continue
      }

      const now = Date.now()
      entries.push({
        id: generateId(),
        partNumber,
        description,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      })
    }

    return { entries, skipped, errors, totalLines }
  }

  /**
   * Auto-detects format and parses accordingly.
   */
  parseAuto(text: string): ParseResult {
    const trimmed = text.trim()
    if (trimmed.includes(',') && !trimmed.includes('\n\n')) {
      return this.parseCSV(trimmed)
    }
    return this.parse(trimmed)
  }
}

export const parserService = new ParserService()
