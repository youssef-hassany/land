import { cacheLife } from "next/cache"
import { BRAND, GridBackground, OG_CONTENT_TYPE, OG_SIZE, Square, Wordmark, landSymbol, renderOg } from "@/lib/og"

export const alt = "Land: free portfolio website builder. Make your land. Land on the internet."
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image() {
  return new Response(await draw(), { headers: { "Content-Type": contentType } })
}

/** Cached, so the image is drawn once at build time. */
async function draw() {
  "use cache"
  cacheLife("max")
  const symbol = await landSymbol()
  const image = await renderOg(
    <>
      <GridBackground />
      <Square col={15} row={1} color={BRAND.mintDark} />
      <Square col={16} row={1} size={2} color={BRAND.green} />
      <Square col={18} row={3} color={BRAND.forest} />
      <Square col={15} row={4} color={BRAND.mint} />
      <Square col={17} row={5} color={BRAND.sun} />
      <Square col={18} row={6} color={BRAND.mintDark} />
      <Square col={16} row={7} color={BRAND.forest} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", width: "100%" }}>
        <Wordmark symbol={symbol} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Figtree", fontWeight: 700, fontSize: 88, lineHeight: 1.02, letterSpacing: -3 }}>
            <span>Make your land.</span>
            <span style={{ color: BRAND.green }}>Land on the internet.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 30, fontWeight: 500, color: "#3f5a4e", maxWidth: 760 }}>
            Free portfolio website builder. Import your resume, pick a theme, publish.
          </div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {["No code", "Open source", "Free"].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                padding: "10px 20px",
                border: `3px solid ${BRAND.forest}`,
                borderRadius: 8,
                background: "white",
                boxShadow: `5px 5px 0 0 ${BRAND.forest}`,
                fontFamily: "Figtree",
                fontWeight: 600,
                fontSize: 24,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </>,
  )
  return image.arrayBuffer()
}
