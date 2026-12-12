import sharp from "sharp"
import {
  BRAND,
  GridBackground,
  OG_CONTENT_TYPE,
  OG_SIZE,
  Square,
  Wordmark,
  canRenderText,
  isArabic,
  landSymbol,
  ogText,
  renderOg,
} from "@/lib/og"
import type { PortfolioData } from "@/lib/schema"
import { uploadIdFromUrl } from "@/lib/schema"
import { getPublishedSite } from "@/lib/sites"
import { readUpload } from "@/lib/uploads"
import { themeKind } from "@/themes/registry"
import { initials } from "@/themes/utils"

export const alt = "Site preview"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

/**
 * The uploaded photo as a PNG data URL (the image renderer can't read WebP).
 * Photos linked from other sites are skipped: the server shouldn't fetch
 * addresses that users type in.
 */
async function avatarDataUrl(url: string, logo: boolean) {
  const id = uploadIdFromUrl(url)
  if (!id) return null
  try {
    const file = await readUpload(id)
    if (!file) return null
    // Logos are often wide or transparent: fit them whole on white instead of cropping.
    const png = await sharp(file.bytes)
      .rotate()
      .resize(320, 320, { fit: logo ? "contain" : "cover", background: "#ffffff" })
      .flatten({ background: "#ffffff" })
      .png()
      .toBuffer()
    return `data:image/png;base64,${png.toString("base64")}`
  } catch {
    return null
  }
}

/** The first few short skills that fit on one line next to the logo. */
function pickTags(skills: string[]) {
  const picked: string[] = []
  let room = 56 // characters
  for (const s of skills) {
    if (!s || s.length > 16 || isArabic(s) || !canRenderText(s)) continue
    room -= s.length + 4
    if (room < 0 || picked.length === 4) break
    picked.push(s)
  }
  return picked
}

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s)

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const site = await getPublishedSite(slug)
  if (!site) return new Response("Not found", { status: 404 })

  const name = clip(site.data.profile.name || site.name, 48)
  let image: Response
  try {
    image = await renderSite(name, site.data, themeKind(site.theme) === "brand")
  } catch (err) {
    // A preview without the person's name beats a broken one.
    console.error("Share image failed, using a plain one", err)
    image = await renderPlain()
  }
  // The default is "cache for a year", but people edit their sites.
  image.headers.set("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400")
  return image
}

async function renderPlain() {
  return renderOg(
    <>
      <GridBackground />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", width: "100%", alignItems: "center", justifyContent: "center", gap: 24 }}>
        <Wordmark symbol={await landSymbol()} size={110} />
        <div style={{ display: "flex", fontSize: 36, fontWeight: 500, color: BRAND.green }}>Made with Land</div>
      </div>
    </>,
  )
}

async function renderSite(name: string, { profile, skills }: PortfolioData, brand: boolean) {
  if (!canRenderText(name)) return renderPlain()
  const headline = clip(profile.headline, 80)
  const location = clip(profile.location, 50)
  const monogram = isArabic(name) ? [...name][0]! : initials(name)
  const TEXT_WIDTH = 730

  const [symbol, avatar, monogramEl, nameEl, headlineEl, locationEl] = await Promise.all([
    landSymbol(),
    avatarDataUrl(profile.avatar, brand),
    ogText(monogram, { size: 104, color: "#ffffff", bold: true, width: 240 }),
    ogText(name, { size: name.length > 30 ? 60 : name.length > 18 ? 72 : 88, color: BRAND.forest, bold: true, width: TEXT_WIDTH, lineHeight: 1.05 }),
    headline && canRenderText(headline) ? ogText(headline, { size: 34, color: BRAND.green, width: TEXT_WIDTH, lineHeight: 1.3 }) : null,
    location && canRenderText(location) ? ogText(location, { size: 26, color: "#3f5a4e", width: TEXT_WIDTH }) : null,
  ])

  return renderOg(
    <>
      <GridBackground />
      <Square col={18} row={0} color={BRAND.mintDark} />
      <Square col={19} row={1} color={BRAND.green} />
      <Square col={17} row={9} color={BRAND.sun} />
      <Square col={18} row={8} color={BRAND.mintDark} />
      <Square col={19} row={9} color={BRAND.forest} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", padding: "72px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 56, flex: 1 }}>
          <div
            style={{
              display: "flex",
              flexShrink: 0,
              alignItems: "center",
              justifyContent: "center",
              width: 260,
              height: 260,
              overflow: "hidden",
              border: `4px solid ${BRAND.forest}`,
              borderRadius: 12,
              boxShadow: `10px 10px 0 0 ${BRAND.forest}`,
              background: BRAND.green,
            }}
          >
            {avatar ? (
               
              <img src={avatar} width={252} height={252} alt="" />
            ) : (
              monogramEl
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 16 }}>
            {nameEl}
            {headlineEl}
            {locationEl}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingRight: 190 }}>
          <div style={{ display: "flex", gap: 12 }}>
            {pickTags(skills).map((s) => (
              <div
                key={s}
                style={{ display: "flex", padding: "8px 16px", border: `3px solid ${BRAND.forest}`, borderRadius: 8, background: "white", fontSize: 22, fontWeight: 500 }}
              >
                {s}
              </div>
            ))}
          </div>
          <Wordmark symbol={symbol} size={30} />
        </div>
      </div>
    </>,
  )
}
