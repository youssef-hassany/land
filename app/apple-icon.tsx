import { cacheLife } from "next/cache"
import { ImageResponse } from "next/og"
import { BRAND, landSymbol } from "@/lib/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default async function AppleIcon() {
  return new Response(await draw(), { headers: { "Content-Type": contentType } })
}

/** Cached, so the image is drawn once at build time. */
async function draw() {
  "use cache"
  cacheLife("max")
  const image = new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: BRAND.mint }}>
      { }
      <img src={await landSymbol()} width={144} height={108} alt="" />
    </div>,
    size,
  )
  return image.arrayBuffer()
}
