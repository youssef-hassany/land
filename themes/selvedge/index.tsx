/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { ReactNode } from "react"
import { Tenor_Sans } from "next/font/google"
import type { PortfolioData, ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"

const display = Tenor_Sans({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-selvedge" })

export const meta: ThemeMeta = {
  id: "selvedge",
  name: "Selvedge",
  description: "A beige and denim lookbook for clothing brands.",
  author: "Land",
  swatch: ["#e0d0b4", "#1c2540", "#f6efe2"],
  kind: "brand",
}

const DISPLAY = "font-[family-name:var(--font-selvedge)] font-normal"
const BUTTON =
  "inline-flex min-h-12 max-w-full items-center px-7 py-3 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
const TEXT_LINK = "underline decoration-1 underline-offset-4 hover:decoration-2"

type Product = PortfolioData["projects"][number]

// Artwork for products without a picture: a sewing pattern piece on cloth.
const INSET = "translate(15 21) scale(0.9)"
const PIECES = [
  // Shirt front. Its stitch line is drawn by hand: scaled down, it would cross the armhole.
  {
    path: "M112 70 L192 92 C170 138 182 176 218 190 L212 342 L82 342 L82 118 C102 114 112 96 112 70 Z",
    stitch: "M122 85 L176 100 C161 144 174 184 206 199 L201 331 L93 331 L93 127 C110 121 120 106 122 85 Z",
  },
  // Trouser leg
  { path: "M105 50 L195 55 C190 110 205 140 240 150 C225 220 205 300 200 360 L115 360 C110 260 90 150 105 50 Z" },
  // Sleeve
  { path: "M50 172 C95 166 105 82 150 82 C195 82 205 166 250 172 L215 340 L85 340 Z" },
  // Skirt panel
  { path: "M100 60 C130 72 170 72 200 60 L250 330 C190 354 110 354 50 330 Z" },
]
const CLOTHS = [
  { cloth: "bg-[#2b3a63]", piece: "fill-[#e0d0b4]", line: "stroke-[#1c2540]" },
  { cloth: "bg-[#f6efe2]", piece: "fill-[#c3a97f]", line: "stroke-[#1c2540]" },
  { cloth: "bg-[#b89b6e]", piece: "fill-[#f6efe2]", line: "stroke-[#1c2540]" },
  { cloth: "bg-[#c9b690]", piece: "fill-[#2b3a63]", line: "stroke-[#f6efe2]" },
]

function Picture({ product, index, className }: { product: Product; index: number; className: string }) {
  if (product.image) return <img src={product.image} alt={product.name} className={`w-full object-cover ${className}`} />
  const { path, stitch } = PIECES[index % PIECES.length]!
  const { cloth, piece, line } = CLOTHS[index % CLOTHS.length]!
  return (
    <div aria-hidden className={`grid w-full place-items-center overflow-hidden ${cloth} ${className}`}>
      <svg viewBox="0 0 300 410" fill="none" className="h-4/5 max-w-full">
        <path d={path} className={piece} />
        {/* Stitch line, then the grainline arrow */}
        <path d={stitch ?? path} transform={stitch ? undefined : INSET} strokeWidth="1.5" strokeDasharray="7 5" className={line} />
        <path d="M150 170 V285 M144 180 L150 170 L156 180 M144 275 L150 285 L156 275" strokeWidth="1.5" className={line} />
      </svg>
    </div>
  )
}

function ProductText({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <div className={`min-w-0 space-y-2 ${large ? "" : "text-sm sm:text-base"}`}>
      <h3 className={`${DISPLAY} ${large ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"}`}>
        {product.url ? (
          <a href={product.url} target="_blank" rel="noreferrer" className={TEXT_LINK}>
            {product.name}
          </a>
        ) : (
          product.name
        )}
      </h3>
      {product.description && (
        <p className="leading-relaxed whitespace-pre-line text-[#54452f]">{product.description}</p>
      )}
      {product.tags.length > 0 && <p className="font-medium">{product.tags.join(", ")}</p>}
    </div>
  )
}

/** The highlights, set like the label sewn inside a garment. */
function GarmentLabel({ name, location, lines }: { name: string; location: string; lines: string[] }) {
  return (
    <section aria-label="Highlights" className="mx-auto w-full max-w-sm bg-[#f6efe2] p-3 text-center shadow-[0_2px_10px_rgb(28_37_64/0.18)]">
      <div className="space-y-6 border border-dashed border-[#1c2540]/50 px-6 py-10">
        <p className={`${DISPLAY} text-3xl`}>{name}</p>
        <ul className="space-y-2 border-y border-[#1c2540]/25 py-6 leading-snug">
          {lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
        {location && <p className="text-sm">{location}</p>}
      </div>
    </section>
  )
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className={`${DISPLAY} text-4xl text-balance sm:text-5xl`}>{children}</h2>
}

/** Long taglines get smaller type so the hero still fits on one screen. */
function heroSize(text: string) {
  if (text.length <= 28) return "text-5xl sm:text-7xl"
  if (text.length <= 60) return "text-4xl sm:text-6xl"
  return "text-3xl sm:text-5xl"
}

export default function SelvedgeTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)

  const name = profile.name || "Your brand"
  const hero = profile.headline || name
  // The first link is the brand's main call to action, the first product fills the hero.
  const [mainLink, ...otherLinks] = links
  const [featured, ...collection] = projects
  const hasContact = !!(mainLink || profile.email)
  const hasAbout = !!profile.bio || skills.length > 0

  const mainButton = (className: string) =>
    mainLink && (
      <a href={mainLink.url} target="_blank" rel="noreferrer" className={`${BUTTON} ${className}`}>
        <span className="truncate">{mainLink.label || prettyUrl(mainLink.url)}</span>
      </a>
    )

  return (
    <div className={`${display.variable} min-h-screen bg-[#e0d0b4] font-sans wrap-break-word text-[#1c2540] antialiased`}>
      <header className="flex items-center justify-between gap-6 px-6 py-5 sm:px-10">
        <div className="flex min-w-0 items-center gap-3">
          {profile.avatar && <img src={profile.avatar} alt="" className="h-11 max-w-32 shrink-0 object-contain" />}
          {/* Without a tagline the name is the headline, so don't say it twice. */}
          {profile.headline && <p className={`${DISPLAY} truncate text-2xl`}>{name}</p>}
        </div>
        <nav className="hidden shrink-0 gap-7 sm:flex">
          {collection.length > 0 && <a href="#collection" className="underline-offset-4 hover:underline">Collection</a>}
          {hasAbout && <a href="#about" className="underline-offset-4 hover:underline">About</a>}
          {hasContact && <a href="#contact" className="underline-offset-4 hover:underline">Contact</a>}
        </nav>
      </header>

      <main>
        <section className={featured ? "grid md:min-h-[42rem] md:grid-cols-2 md:grid-rows-[1fr_auto]" : ""}>
          <div className={`min-w-0 px-6 sm:px-10 ${featured ? "pt-10 pb-12 md:pt-20" : "py-24 sm:py-36"}`}>
            <h1 className={`${DISPLAY} max-w-4xl leading-[1.05] text-balance ${heroSize(hero)}`}>{hero}</h1>
            {(mainLink || collection.length > 0) && (
              <div className="mt-10 flex flex-wrap gap-4">
                {mainButton("bg-[#1c2540] text-[#f6efe2] hover:bg-[#2b3a63]")}
                {collection.length > 0 && (
                  <a href="#collection" className={`${BUTTON} border border-[#1c2540] hover:bg-[#1c2540] hover:text-[#f6efe2]`}>
                    See the collection
                  </a>
                )}
              </div>
            )}
          </div>
          {featured && (
            <>
              <div className="relative aspect-[4/5] md:col-start-2 md:row-span-2 md:row-start-1 md:aspect-auto">
                <Picture product={featured} index={0} className="absolute inset-0 h-full" />
              </div>
              <div className="max-w-xl min-w-0 px-6 py-8 sm:px-10 md:pb-10">
                <ProductText product={featured} large />
              </div>
            </>
          )}
        </section>

        {collection.length > 0 && (
          <section id="collection" className="scroll-mt-6 space-y-10 px-6 py-20 sm:px-10 sm:py-28">
            <Heading>The collection</Heading>
            <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 ${collection.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {collection.map((p, i) => (
                <div key={i} className="min-w-0 space-y-4">
                  <Picture product={p} index={i + 1} className="aspect-[3/4]" />
                  <ProductText product={p} />
                </div>
              ))}
            </div>
          </section>
        )}

        {hasAbout && (
          <section id="about" className="scroll-mt-6 bg-[#cdb993]">
            <div className={`mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 sm:px-10 sm:py-28 ${profile.bio && skills.length > 0 ? "md:grid-cols-[3fr_2fr]" : ""}`}>
              {profile.bio && (
                <div className="max-w-2xl min-w-0 space-y-8">
                  <Heading>About us</Heading>
                  <p className="text-lg leading-relaxed whitespace-pre-line sm:text-xl sm:leading-relaxed">{profile.bio}</p>
                  {/* The label carries the location when there is one. */}
                  {profile.location && skills.length === 0 && <p className="font-medium">{profile.location}</p>}
                </div>
              )}
              {skills.length > 0 && <GarmentLabel name={name} location={profile.location} lines={skills} />}
            </div>
          </section>
        )}

        {experience.length > 0 && (
          <section className="mx-auto max-w-6xl space-y-10 px-6 py-20 sm:px-10 sm:py-28">
            <Heading>Our story</Heading>
            <ol>
              {experience.map((e, i) => (
                <li key={i} className="grid gap-x-10 gap-y-2 border-t border-[#1c2540]/30 py-7 md:grid-cols-[1fr_2fr_3fr]">
                  {/* A milestone is a moment: no "– Present" when only the start is set. */}
                  <p className="min-w-0 tabular-nums">{e.end ? formatRange(e.start, e.end) : e.start}</p>
                  <div className="min-w-0">
                    <h3 className={`${DISPLAY} text-2xl`}>{e.role || e.company}</h3>
                    {((e.role && e.company) || e.location) && (
                      <p className="mt-1 text-[#54452f]">{[e.role && e.company, e.location].filter(Boolean).join(", ")}</p>
                    )}
                  </div>
                  {e.description && (
                    <p className="min-w-0 leading-relaxed whitespace-pre-line text-[#54452f]">{e.description}</p>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {education.length > 0 && (
          <section className="bg-[#f6efe2]">
            <div className="mx-auto max-w-6xl space-y-10 px-6 py-20 sm:px-10">
              <Heading>Recognition</Heading>
              <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {education.map((e, i) => (
                  <li key={i} className="min-w-0 space-y-1">
                    <p className={`${DISPLAY} text-xl`}>{e.degree || e.school}</p>
                    {((e.degree && e.school) || e.end || e.start) && (
                      <p className="text-[#54452f]">{[e.degree && e.school, e.end || e.start].filter(Boolean).join(", ")}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      <footer id="contact" className="scroll-mt-6 bg-[#1c2540] text-[#f6efe2]">
        <div className={`space-y-14 px-6 pb-10 sm:px-10 ${hasContact ? "pt-20 sm:pt-24" : "pt-10"}`}>
          {hasContact && (
            <div className="space-y-8">
              <p className={`${DISPLAY} text-4xl sm:text-6xl`}>Get in touch</p>
              <div className="flex flex-wrap items-center gap-4">
                {mainButton("bg-[#e0d0b4] text-[#1c2540] hover:bg-[#f6efe2]")}
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className={`${BUTTON} border border-[#e0d0b4]/50 hover:border-[#e0d0b4]`}>
                    <span className="truncate">{profile.email}</span>
                  </a>
                )}
              </div>
            </div>
          )}
          <div className={`flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-[#e0d0b4] ${hasContact ? "border-t border-[#e0d0b4]/25 pt-8" : ""}`}>
            <p className="min-w-0">© {name}</p>
            {otherLinks.length > 0 && (
              <ul className="flex min-w-0 flex-wrap gap-x-7 gap-y-3">
                {otherLinks.map((l, i) => (
                  <li key={i} className="min-w-0">
                    <a href={l.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-[#f6efe2] hover:underline">
                      {l.label || prettyUrl(l.url)}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
