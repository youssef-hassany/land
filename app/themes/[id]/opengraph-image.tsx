import { cacheLife } from "next/cache"
import { BRAND, GridBackground, OG_CONTENT_TYPE, OG_SIZE, Wordmark, landSymbol, renderOg } from "@/lib/og"
import { themes } from "@/themes/registry"

export const alt = "A theme for Land, the free portfolio website builder"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export function generateStaticParams() {
  return themes.map((t) => ({ id: t.meta.id }))
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return new Response(await draw(id), { headers: { "Content-Type": contentType } })
}

/** Cached, so the image is drawn once at build time. */
async function draw(id: string) {
  "use cache"
  cacheLife("max")
  const meta = themes.find((t) => t.meta.id === id)?.meta ?? themes[0]!.meta
  const [bg, text, accent] = meta.swatch
  const symbol = await landSymbol()

  const image = await renderOg(
    <>
      <GridBackground />
      <div style={{ position: "relative", display: "flex", width: "100%", padding: "64px 72px", gap: 56, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 28 }}>
          <Wordmark symbol={symbol} size={38} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <span style={{ fontSize: 26, fontWeight: 500, color: BRAND.green }}>{meta.kind === "brand" ? "Landing page theme" : "Portfolio theme"}</span>
            <span style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 92, letterSpacing: -3, lineHeight: 1 }}>{meta.name}</span>
            <span style={{ fontSize: 30, color: "#3f5a4e", maxWidth: 560 }}>{meta.description}</span>
          </div>
        </div>
        {/* A mini "page" in the theme's colors */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 380,
            height: 420,
            background: bg,
            border: `4px solid ${BRAND.forest}`,
            borderRadius: 12,
            boxShadow: `10px 10px 0 0 ${BRAND.forest}`,
            padding: 36,
            gap: 18,
          }}
        >
          <div style={{ width: 72, height: 72, borderRadius: 999, background: accent }} />
          <div style={{ width: 240, height: 26, background: text, borderRadius: 4 }} />
          <div style={{ width: 170, height: 16, background: text, opacity: 0.45, borderRadius: 4 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
            {[290, 270, 300, 220].map((w, i) => (
              <div key={i} style={{ width: w, height: 12, background: text, opacity: 0.22, borderRadius: 4 }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
            <div style={{ width: 140, height: 56, background: accent, opacity: 0.85, borderRadius: 6 }} />
            <div style={{ width: 140, height: 56, background: text, opacity: 0.15, borderRadius: 6 }} />
          </div>
        </div>
      </div>
    </>,
  )
  return image.arrayBuffer()
}
