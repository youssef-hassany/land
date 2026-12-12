/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { ReactNode } from "react"
import { Bricolage_Grotesque } from "next/font/google"
import type { PortfolioData, ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-billboard" })

export const meta: ThemeMeta = {
  id: "billboard",
  name: "Billboard",
  description: "A loud landing page for brands, products and small businesses.",
  author: "Land",
  swatch: ["#ff6a3d", "#17120f", "#ffe1d4"],
  kind: "brand",
}

const DISPLAY = "font-[family-name:var(--font-billboard)] font-extrabold tracking-tight"
const BUTTON =
  "inline-flex min-h-12 max-w-full items-center rounded-full px-7 py-3 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"

type Project = PortfolioData["projects"][number]

// Artwork for products without a picture: one flat shape per tile.
const TILES = [
  { tile: "bg-[#17120f]", shape: "bg-[#ff6a3d] rounded-full" },
  { tile: "bg-[#ff6a3d]", shape: "bg-[#17120f] rounded-t-full" },
  { tile: "bg-[#ffc9b3]", shape: "bg-[#ff6a3d] rounded-tl-full" },
  { tile: "bg-[#5b1f3a]", shape: "bg-[#ffc9b3] rounded-br-full" },
]

function Picture({ project, index, className }: { project: Project; index: number; className: string }) {
  if (project.image) return <img src={project.image} alt={project.name} className={`w-full object-cover ${className}`} />
  const { tile, shape } = TILES[index % TILES.length]!
  return (
    <div aria-hidden className={`grid w-full place-items-center overflow-hidden ${tile} ${className}`}>
      <div className={`aspect-square h-3/5 ${shape}`} />
    </div>
  )
}

function ProductText({ project, large = false }: { project: Project; large?: boolean }) {
  return (
    <div className="min-w-0 space-y-3">
      <h3 className={`${DISPLAY} ${large ? "text-4xl sm:text-5xl" : "text-2xl"}`}>{project.name}</h3>
      {project.description && (
        <p className={`leading-relaxed whitespace-pre-line text-[#5c4f48] ${large ? "text-lg" : ""}`}>
          {project.description}
        </p>
      )}
      {project.tags.length > 0 && <p className="text-sm font-medium text-[#5c4f48]">{project.tags.join(" · ")}</p>}
      {project.url && (
        <a
          href={project.url}
          target="_blank"
          rel="noreferrer"
          className="inline-block max-w-full py-1 font-semibold underline decoration-[#ff6a3d] decoration-2 underline-offset-4 hover:decoration-[#17120f]"
        >
          See {project.name}
        </a>
      )}
    </div>
  )
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className={`${DISPLAY} text-4xl text-balance sm:text-6xl`}>{children}</h2>
}

/** Long taglines get smaller type so the hero still fits on one screen. */
function heroSize(text: string) {
  if (text.length <= 28) return "text-6xl sm:text-8xl lg:text-9xl"
  if (text.length <= 60) return "text-5xl sm:text-7xl lg:text-8xl"
  return "text-4xl sm:text-5xl lg:text-6xl"
}

export default function BillboardTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)

  const name = profile.name || "Your brand"
  const hero = profile.headline || name
  // The first link is the brand's main call to action.
  const [mainLink, ...otherLinks] = links
  const [featured, ...moreProjects] = projects
  const hasContact = !!(mainLink || profile.email)

  const mainButton = (className: string) =>
    mainLink && (
      <a href={mainLink.url} target="_blank" rel="noreferrer" className={`${BUTTON} ${className}`}>
        <span className="truncate">{mainLink.label || prettyUrl(mainLink.url)}</span>
      </a>
    )

  return (
    <div className={`${display.variable} min-h-screen bg-white font-sans wrap-break-word text-[#17120f] antialiased`}>
      <div className="bg-[#ff6a3d]">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-6 sm:px-10">
          <div className="flex min-w-0 items-center gap-3">
            {profile.avatar && <img src={profile.avatar} alt="" className="h-11 max-w-32 shrink-0 object-contain" />}
            {/* Without a tagline the name is the headline, so don't say it twice. */}
            {profile.headline && <p className={`${DISPLAY} truncate text-2xl`}>{name}</p>}
          </div>
          <nav className="hidden shrink-0 gap-7 font-medium sm:flex">
            {projects.length > 0 && <a href="#offer" className="underline-offset-4 hover:underline">What we offer</a>}
            {profile.bio && <a href="#about" className="underline-offset-4 hover:underline">About</a>}
            {hasContact && <a href="#contact" className="underline-offset-4 hover:underline">Contact</a>}
          </nav>
        </header>

        <section className="mx-auto max-w-6xl px-6 pt-16 pb-20 sm:px-10 sm:pt-24 sm:pb-28">
          <h1 className={`${DISPLAY} leading-[0.95] text-balance ${heroSize(hero)}`}>{hero}</h1>
          {(mainLink || projects.length > 0) && (
            <div className="mt-12 flex flex-wrap gap-4">
              {mainButton("bg-[#17120f] text-white hover:bg-[#3a2d26]")}
              {projects.length > 0 && (
                <a href="#offer" className={`${BUTTON} border-2 border-[#17120f] hover:bg-[#17120f] hover:text-white`}>
                  See what we offer
                </a>
              )}
            </div>
          )}
        </section>
      </div>

      {skills.length > 0 && (
        <section aria-label="Highlights" className="bg-[#17120f] text-white">
          <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-10 gap-y-3 px-6 py-7 sm:px-10">
            {skills.map((s, i) => (
              <li key={i} className="flex min-w-0 items-center gap-3 text-lg font-medium">
                <span aria-hidden className="size-2.5 shrink-0 bg-[#ff6a3d]" />
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      <main>
        {featured && (
          <section id="offer" className="mx-auto max-w-6xl scroll-mt-6 space-y-12 px-6 py-20 sm:px-10 sm:py-28">
            <Heading>What we offer</Heading>
            <div className="grid items-center gap-8 md:grid-cols-[3fr_2fr] md:gap-12">
              <Picture project={featured} index={0} className="aspect-[4/3] rounded-3xl" />
              <ProductText project={featured} large />
            </div>
            {moreProjects.length > 0 && (
              <div className={`grid gap-x-8 gap-y-12 sm:grid-cols-2 ${moreProjects.length % 3 === 0 ? "lg:grid-cols-3" : ""}`}>
                {moreProjects.map((p, i) => (
                  <div key={i} className="space-y-5">
                    <Picture project={p} index={i + 1} className="aspect-[4/3] rounded-3xl" />
                    <ProductText project={p} />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {profile.bio && (
          <section id="about" className="scroll-mt-6 bg-[#ffe1d4]">
            <div className="mx-auto grid max-w-6xl gap-8 px-6 py-20 sm:px-10 sm:py-28 md:grid-cols-[2fr_3fr] md:gap-12">
              <div className="min-w-0 space-y-4">
                <Heading>About us</Heading>
                {profile.location && <p className="text-lg font-medium">{profile.location}</p>}
              </div>
              <p className="min-w-0 text-xl leading-relaxed whitespace-pre-line sm:text-2xl sm:leading-relaxed">
                {profile.bio}
              </p>
            </div>
          </section>
        )}

        {experience.length > 0 && (
          <section className="mx-auto max-w-6xl space-y-12 px-6 py-20 sm:px-10 sm:py-28">
            <Heading>Our story so far</Heading>
            <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {experience.map((e, i) => (
                <li key={i} className="min-w-0 space-y-2 border-t-4 border-[#17120f] pt-5">
                  {(e.start || e.end) && (
                    // A milestone is a moment: no "– Present" when only the start is set.
                    <p className="font-semibold text-[#b8390f] tabular-nums">{e.end ? formatRange(e.start, e.end) : e.start}</p>
                  )}
                  <h3 className={`${DISPLAY} text-2xl`}>{e.role || e.company}</h3>
                  {((e.role && e.company) || e.location) && (
                    <p className="font-medium text-[#5c4f48]">
                      {[e.role && e.company, e.location].filter(Boolean).join(", ")}
                    </p>
                  )}
                  {e.description && (
                    <p className="leading-relaxed whitespace-pre-line text-[#5c4f48]">{e.description}</p>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {education.length > 0 && (
          <section className="border-t border-[#17120f]/15">
            <div className="mx-auto grid max-w-6xl gap-8 px-6 py-20 sm:px-10 md:grid-cols-[2fr_3fr] md:gap-12">
              <h2 className={`${DISPLAY} text-3xl sm:text-4xl`}>Recognition</h2>
              <ul className="min-w-0 divide-y divide-[#17120f]/15">
                {education.map((e, i) => (
                  <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-xl font-semibold">{e.degree || e.school}</p>
                      {e.degree && e.school && <p className="text-[#5c4f48]">{e.school}</p>}
                    </div>
                    {(e.end || e.start) && <p className="text-[#5c4f48] tabular-nums">{e.end || e.start}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      <footer id="contact" className="scroll-mt-6 bg-[#17120f] text-white">
        <div className={`mx-auto max-w-6xl space-y-14 px-6 pb-10 sm:px-10 ${hasContact ? "pt-20 sm:pt-28" : "pt-10"}`}>
          {hasContact && (
            <div className="space-y-10">
              <p className={`${DISPLAY} text-5xl leading-none sm:text-8xl`}>Come say hello.</p>
              <div className="flex flex-wrap items-center gap-4">
                {mainButton("bg-[#ff6a3d] text-[#17120f] hover:bg-white")}
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className={`${BUTTON} border-2 border-white/40 hover:border-white`}>
                    <span className="truncate">{profile.email}</span>
                  </a>
                )}
              </div>
            </div>
          )}
          <div className={`flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-white/75 ${hasContact ? "border-t border-white/20 pt-8" : ""}`}>
            <p className="min-w-0">© {name}</p>
            {otherLinks.length > 0 && (
              <ul className="flex flex-wrap gap-x-7 gap-y-3">
                {otherLinks.map((l, i) => (
                  <li key={i}>
                    <a href={l.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-white hover:underline">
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
