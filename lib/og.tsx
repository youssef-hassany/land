import "server-only"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import sharp from "sharp"
import type { ReactNode } from "react"

/** Shared look for Land's Open Graph / social share images (1200x630). */

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = "image/png"

export const BRAND = {
  forest: "#193329",
  sun: "#f59e0b",
  cream: "#f8f6ef",
  green: "#047857",
  mint: "#d1fae5",
  mintDark: "#a7f3d0",
  paper: "#f4fbf7",
  grid: "#d5ece0",
}

const fontsDir = join(process.cwd(), "assets/fonts")
async function loadFonts() {
  const [figtree700, figtree600, inter400, inter500] = await Promise.all(
    ["figtree-700.ttf", "figtree-600.ttf", "inter-400.ttf", "inter-500.ttf"].map((f) => readFile(join(fontsDir, f))),
  )
  return [
    { name: "Figtree", data: figtree700, weight: 700 as const, style: "normal" as const },
    { name: "Figtree", data: figtree600, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: inter400, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: inter500, weight: 500 as const, style: "normal" as const },
  ]
}

let symbolDataUrl: Promise<string> | undefined
/** The sun-over-hill symbol as a data URL. */
export function landSymbol() {
  symbolDataUrl ??= readFile(join(process.cwd(), "public/land-symbol-color.svg"), "utf8").then(
    (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`,
  )
  return symbolDataUrl
}

/** Graph-paper background with a few solid squares, like the landing page. */
export function GridBackground({ line = BRAND.grid, cell = 60 }: { line?: string; cell?: number }) {
  const cols = Math.ceil(OG_SIZE.width / cell)
  const rows = Math.ceil(OG_SIZE.height / cell)
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex" }}>
      {Array.from({ length: cols + 1 }, (_, i) => (
        <div key={`c${i}`} style={{ position: "absolute", left: i * cell, top: 0, width: 1, height: OG_SIZE.height, background: line }} />
      ))}
      {Array.from({ length: rows + 1 }, (_, i) => (
        <div key={`r${i}`} style={{ position: "absolute", top: i * cell, left: 0, height: 1, width: OG_SIZE.width, background: line }} />
      ))}
    </div>
  )
}

/** A square snapped to the 60px grid. */
export function Square({ col, row, color, size = 1 }: { col: number; row: number; color: string; size?: number }) {
  return (
    <div
      style={{
        position: "absolute",
        left: col * 60 + 1,
        top: row * 60 + 1,
        width: size * 60 - 1,
        height: size * 60 - 1,
        background: color,
      }}
    />
  )
}

/** Symbol + "Land" wordmark. */
export function Wordmark({ symbol, size = 44, color = BRAND.forest }: { symbol: string; size?: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.3 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
      <img src={symbol} width={size * 1.33} height={size} alt="" />
      <span style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: size, color, letterSpacing: -1 }}>Land</span>
    </div>
  )
}

const ARABIC_RE = /[\p{Script=Arabic}]/u
/** Right-to-left or complex scripts that neither renderer below is set up for. */
const UNSUPPORTED_RE = /[\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Thai}\p{Script=Khmer}\p{Script=Myanmar}]/u

export const isArabic = (text: string) => ARABIC_RE.test(text)
export const canRenderText = (text: string) => !UNSUPPORTED_RE.test(text)

/**
 * Text for an OG image. ImageResponse can't join Arabic letters or order them
 * right to left, so Arabic is drawn by sharp (Pango) and placed as a picture.
 */
export async function ogText(
  text: string,
  { size, color, bold = false, width, lineHeight = 1.2 }: { size: number; color: string; bold?: boolean; width: number; lineHeight?: number },
): Promise<ReactNode> {
  if (!isArabic(text)) {
    return (
      <div
        style={{
          display: "flex",
          fontFamily: bold ? "Figtree" : "Inter",
          fontWeight: bold ? 700 : 500,
          fontSize: size,
          letterSpacing: bold ? -size / 40 : 0,
          lineHeight,
          color,
        }}
      >
        {text}
      </div>
    )
  }

  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${escaped}</span>`,
      font: `IBM Plex Sans Arabic ${bold ? "Bold" : "Medium"} ${size}`,
      fontfile: join(fontsDir, `plex-arabic-${bold ? "Bold" : "Medium"}.ttf`),
      width,
      dpi: 72,
      rgba: true,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true })
  return (
    // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser
    <img src={`data:image/png;base64,${data.toString("base64")}`} width={info.width} height={info.height} alt="" />
  )
}

/**
 * Renders to a finished PNG. ImageResponse streams, so without buffering a
 * rendering error would drop the connection instead of being catchable.
 */
export async function renderOg(node: ReactNode) {
  const image = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: BRAND.paper,
        fontFamily: "Inter",
        color: BRAND.forest,
      }}
    >
      {node}
    </div>,
    { ...OG_SIZE, fonts: await loadFonts() },
  )
  return new Response(await image.arrayBuffer(), { headers: image.headers })
}
