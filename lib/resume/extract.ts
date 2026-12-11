import "server-only"
import { extractLinks, extractTextItems, getDocumentProxy } from "unpdf"
import mammoth from "mammoth"

export type ExtractedResume = {
  /** Text lines in reading order. */
  lines: string[]
  /** Hyperlink targets embedded in the file (PDF only), e.g. a "GitHub" label linking to github.com/... */
  links: string[]
}

export class ResumeFormatError extends Error {}

export type ResumeKind = "pdf" | "docx" | "txt"

/** Detects the file type from its first bytes. */
export function detectResumeKind(bytes: Uint8Array, filename: string): ResumeKind | null {
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return "pdf" // %PDF
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && /\.docx$/i.test(filename)) return "docx" // PK (zip)
  if (/\.txt$/i.test(filename)) return "txt"
  return null
}

export async function extractResume(bytes: Uint8Array, kind: ResumeKind): Promise<ExtractedResume> {
  if (kind === "txt") return { lines: splitLines(new TextDecoder().decode(bytes)), links: [] }

  if (kind === "docx") {
    try {
      // Go through HTML so list items keep their bullets and links keep their targets.
      const { value: html } = await mammoth.convertToHtml({ buffer: Buffer.from(bytes) })
      return { lines: splitLines(htmlToText(html)), links: hrefs(html) }
    } catch {
      throw new ResumeFormatError("Couldn't read this Word file")
    }
  }

  let pdf
  try {
    pdf = await getDocumentProxy(new Uint8Array(bytes))
  } catch {
    throw new ResumeFormatError("Couldn't read this PDF")
  }
  const [{ items }, { links }] = await Promise.all([extractTextItems(pdf), extractLinks(pdf)])
  const lines = items.flatMap((pageItems) => pdfLines(pageItems))
  if (lines.join("").trim().length < 20) {
    throw new ResumeFormatError("This PDF has no selectable text (it may be a scanned image)")
  }
  return { lines, links: links.flat().filter(Boolean) }
}

function htmlToText(html: string) {
  return html
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/(p|h[1-6]|li|tr|div)>|<br\s*\/?>/gi, "\n")
    .replace(/<\/td>/gi, "   ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

function hrefs(html: string) {
  return [...html.matchAll(/href="([^"]+)"/gi)].map((m) => m[1]!.replace(/&amp;/g, "&")).filter((u) => /^https?:/i.test(u))
}

function splitLines(text: string) {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
}

type Item = { str: string; x: number; y: number; width: number; fontSize: number }

/**
 * Rebuilds lines from positioned PDF text: groups items with the same
 * baseline, orders them left to right, and keeps big horizontal gaps
 * (side-by-side columns) as separate lines.
 */
function pdfLines(items: Item[]): string[] {
  const rows: { y: number; items: Item[] }[] = []
  for (const item of items) {
    if (!item.str.trim()) continue
    const tolerance = Math.max(2, item.fontSize * 0.35)
    const row = rows.find((r) => Math.abs(r.y - item.y) <= tolerance)
    if (row) row.items.push(item)
    else rows.push({ y: item.y, items: [item] })
  }
  // PDF y grows upwards: top of the page first.
  rows.sort((a, b) => b.y - a.y)

  const out: string[] = []
  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x)
    let line = ""
    let prevEnd: number | null = null
    for (const item of row.items) {
      const gap = prevEnd === null ? 0 : item.x - prevEnd
      if (prevEnd !== null && gap > item.fontSize * 4) {
        out.push(line.trim())
        line = ""
      } else if (prevEnd !== null && gap > item.fontSize * 0.15 && !line.endsWith(" ") && !item.str.startsWith(" ")) {
        line += " "
      }
      line += item.str
      prevEnd = item.x + item.width
    }
    if (line.trim()) out.push(line.replace(/\s+/g, " ").trim())
  }
  return out
}
