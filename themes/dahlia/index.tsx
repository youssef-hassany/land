/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import { Albert_Sans, Yeseva_One } from "next/font/google"
import type { PortfolioData, ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"
import { Flower, FlowerBed, FlowerFrame, GiantDahlia, Leaf } from "./flowers"
import styles from "./dahlia.module.css"

const display = Yeseva_One({ weight: "400", preload: false, variable: "--font-dahlia" })
const body = Albert_Sans({ preload: false, variable: "--font-dahlia-body" })

export const meta: ThemeMeta = {
  id: "dahlia",
  name: "Dahlia",
  description: "Giant flowers that open petal by petal, for brands with some romance.",
  author: "Land",
  swatch: ["#d8c6f5", "#3d0f3a", "#e8321f"],
  kind: "brand",
}

const DISPLAY = "font-[family-name:var(--font-dahlia)] font-normal"
const LINK = "underline decoration-2 underline-offset-4 hover:decoration-4"
const BUTTON =
  "inline-flex min-h-13 max-w-full items-center rounded-full px-8 py-3 text-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"

// Each product gets a flower on its own ground. The numbers match the flowers in flowers.tsx.
const PLOTS = [
  { ground: "bg-[#ffd45e]", flower: 1 },
  { ground: "bg-[#f9512e]", flower: 4 },
  { ground: "bg-[#8fc7f0]", flower: 3 },
  { ground: "bg-[#b9dba0]", flower: 2 },
  { ground: "bg-[#ffb3cf]", flower: 0 },
]

function Plot({ project, index, wide }: { project: PortfolioData["projects"][number]; index: number; wide: boolean }) {
  const { ground, flower } = PLOTS[index % PLOTS.length]!
  return (
    <article
      className={`relative flex min-w-0 flex-col justify-end overflow-clip ${ground} ${styles.plot} ${wide ? "md:col-span-2 md:min-h-[38rem] md:flex-row-reverse md:items-center md:justify-between" : "md:min-h-[52rem]"}`}
    >
      {project.image ? (
        <img
          src={project.image}
          alt={project.name}
          className={`mx-auto mt-10 aspect-square w-[82%] max-w-xl object-cover [clip-path:url(#dahlia-frame)] ${wide ? "md:mr-10 md:mb-10 md:w-1/2" : "md:mt-12 md:mb-auto"}`}
        />
      ) : (
        <div className={`relative ${wide ? "h-96 md:h-auto md:w-1/2 md:self-stretch" : "h-96 md:h-auto md:flex-1"}`}>
          <Flower
            index={flower}
            id={`plot-${index}`}
            className={`absolute aspect-square ${styles.bloom} ${index % 2 ? "-top-[14%] -left-[4%]" : "-top-[14%] -right-[4%]"} w-[98%] max-w-[42rem]`}
          />
        </div>
      )}
      <div className="relative max-w-xl min-w-0 space-y-4 px-6 pt-10 pb-12 sm:px-12 sm:pb-14">
        <h3 className={`${DISPLAY} text-4xl leading-none sm:text-6xl`}>
          {project.url ? (
            <a href={project.url} target="_blank" rel="noreferrer" className={LINK}>
              {project.name}
            </a>
          ) : (
            project.name
          )}
        </h3>
        {project.description && <p className="text-lg leading-snug whitespace-pre-line sm:text-xl sm:leading-snug">{project.description}</p>}
        {project.tags.length > 0 && <p className="text-lg font-bold">{project.tags.join(", ")}</p>}
      </div>
    </article>
  )
}

/** Long taglines get smaller type to fit on one screen, long words to stay clear of the flower. */
function heroSize(text: string) {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length))
  if (text.length <= 34 && longest <= 7) return "text-6xl sm:text-8xl lg:text-[min(9vw,17svh)]"
  if (text.length <= 64 && longest <= 11) return "text-5xl sm:text-7xl"
  return "text-4xl sm:text-5xl"
}

export default function DahliaTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)
  const name = profile.name || "Your brand"
  const hero = profile.headline || name
  // The first link is the brand's main call to action.
  const [mainLink, ...otherLinks] = links

  const mainButton = (className: string) =>
    mainLink && (
      <a href={mainLink.url} target="_blank" rel="noreferrer" className={`${BUTTON} ${className}`}>
        <span className="truncate">{mainLink.label || prettyUrl(mainLink.url)}</span>
      </a>
    )

  return (
    <div
      className={`${display.variable} ${body.variable} relative min-h-screen overflow-x-clip bg-[#d8c6f5] font-[family-name:var(--font-dahlia-body)] wrap-break-word text-[#3d0f3a] antialiased`}
    >
      <FlowerFrame />
      <header className="relative flex min-h-[max(100svh,46rem)] flex-col overflow-clip pb-[90vw] lg:pb-0">
        <Leaf className="absolute right-[42%] -bottom-6 hidden w-96 rotate-[24deg] lg:block" />
        <Leaf className="absolute top-2 right-[34%] hidden w-80 rotate-[205deg] lg:block" />
        <GiantDahlia className="absolute -bottom-[42vw] left-1/2 w-[128vw] max-w-none -translate-x-1/2 lg:top-1/2 lg:-right-[16vw] lg:bottom-auto lg:left-auto lg:w-[max(min(78vw,130svh),48rem)] lg:translate-x-0 lg:-translate-y-[46%]" />
        <Flower index={1} id="hero-poppy" live className="absolute -bottom-28 -left-24 hidden w-80 lg:block" />

        <div className="relative flex min-w-0 items-center gap-3 px-6 pt-7 sm:px-10">
          {profile.avatar && <img src={profile.avatar} alt="" className="h-12 max-w-32 shrink-0 object-contain" />}
          {/* Without a tagline the name is the headline, so don't say it twice. */}
          {profile.headline && <p className={`${DISPLAY} min-w-0 leading-tight lg:max-w-[45vw] ${name.length > 24 ? "text-xl" : "text-3xl"}`}>{name}</p>}
        </div>
        <div className="relative flex flex-1 flex-col justify-center gap-9 px-6 py-14 sm:px-10 lg:w-[46%] lg:pb-40">
          <h1 className={`${DISPLAY} leading-[0.98] text-balance ${heroSize(hero)}`}>{hero}</h1>
          <div>{mainButton("bg-[#3d0f3a] text-[#fff0f6] hover:bg-[#7a1f6b]")}</div>
        </div>
      </header>

      <main>
        {projects.length > 0 && (
          <section aria-label="Products and services" className="grid md:grid-cols-2">
            {projects.map((p, i) => (
              <Plot key={i} project={p} index={i} wide={i === projects.length - 1 && projects.length % 2 === 1} />
            ))}
          </section>
        )}

        {skills.length > 0 && (
          <section aria-label="Highlights" className="bg-[#fff0f6] px-6 py-24 sm:px-10 sm:py-32">
            <ul className={`${DISPLAY} mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-5 text-center text-3xl leading-tight sm:gap-x-9 sm:gap-y-8 sm:text-6xl`}>
              {skills.map((s, i) => (
                <li key={i} className="flex max-w-full min-w-0 items-center gap-x-6 sm:gap-x-9">
                  <span className="min-w-0">{s}</span>
                  {i < skills.length - 1 && <Flower index={i + 1} id={`mark-${i}`} className="size-12 shrink-0 sm:size-20" />}
                </li>
              ))}
            </ul>
          </section>
        )}

        {profile.bio && (
          <section className="bg-[#1f5a3c] text-[#fff0f6]">
            <div className="mx-auto max-w-5xl space-y-10 px-6 py-24 sm:px-10 sm:py-36">
              <h2 className={`${DISPLAY} text-5xl leading-none text-[#ffb3cf] sm:text-7xl`}>About us</h2>
              <p
                className={`whitespace-pre-line ${profile.bio.length <= 420 ? "text-2xl leading-snug sm:text-4xl sm:leading-snug" : "text-xl leading-relaxed sm:text-2xl sm:leading-relaxed"}`}
              >
                {profile.bio}
              </p>
              {profile.location && <p className="text-xl font-semibold text-[#ffb3cf]">{profile.location}</p>}
            </div>
          </section>
        )}

        {experience.length > 0 && (
          <section className="mx-auto max-w-5xl space-y-16 px-6 py-24 sm:px-10 sm:py-36">
            <h2 className={`${DISPLAY} text-5xl leading-none sm:text-7xl`}>Our story</h2>
            {/* One stem. The flowers on it get bigger with every milestone. */}
            <ol>
              {experience.map((e, i) => {
                const growth = experience.length === 1 ? 1 : i / (experience.length - 1)
                return (
                  <li key={i} className="relative grid grid-cols-[5.5rem_1fr] gap-x-6 pb-16 last:pb-0 sm:grid-cols-[13rem_1fr] sm:gap-x-12">
                    {i < experience.length - 1 && (
                      <span aria-hidden className="absolute top-10 -bottom-12 left-[calc(2.75rem-3px)] w-1.5 bg-[#1f6b45] sm:left-[calc(6.5rem-3px)]" />
                    )}
                    <div className="relative">
                      {i < experience.length - 1 && (
                        <Leaf className={`absolute -bottom-6 left-1/2 w-12 origin-left sm:w-24 ${i % 2 ? "rotate-[205deg]" : "-rotate-[25deg]"}`} />
                      )}
                      <div className="mx-auto w-full" style={{ width: `${46 + growth * 54}%` }}>
                        <Flower index={i + 1} id={`story-${i}`} className="w-full" />
                      </div>
                    </div>
                    <div className="min-w-0 space-y-3 pt-1 sm:pt-4">
                      {/* A milestone is a moment: no "– Present" when only the start is set. */}
                      {(e.start || e.end) && (
                        <p className="text-xl font-bold text-[#b3202a]">{e.end ? formatRange(e.start, e.end) : e.start}</p>
                      )}
                      <h3 className={`${DISPLAY} text-3xl leading-tight sm:text-5xl`}>{e.role || e.company}</h3>
                      {((e.role && e.company) || e.location) && (
                        <p className="text-lg font-semibold">{[e.role && e.company, e.location].filter(Boolean).join(", ")}</p>
                      )}
                      {e.description && <p className="max-w-xl text-lg leading-snug whitespace-pre-line sm:text-xl">{e.description}</p>}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        {education.length > 0 && (
          <section className="bg-[#ffd45e]">
            <div className="mx-auto max-w-5xl space-y-12 px-6 py-24 sm:px-10">
              <h2 className={`${DISPLAY} text-5xl leading-none sm:text-7xl`}>Recognition</h2>
              <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
                {education.map((e, i) => (
                  <li key={i} className="min-w-0 space-y-2">
                    <p className={`${DISPLAY} text-3xl leading-tight`}>{e.degree || e.school}</p>
                    {((e.degree && e.school) || e.end || e.start) && (
                      <p className="text-lg">{[e.degree && e.school, e.end || e.start].filter(Boolean).join(", ")}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      <footer className="relative overflow-clip bg-[#ffb3cf]">
        <div className="relative flex flex-col items-center gap-8 px-6 pt-24 text-center sm:px-10 sm:pt-32">
          {(mainLink || profile.email) && (
            <>
              <p className={`${DISPLAY} text-5xl leading-none sm:text-8xl`}>Get in touch</p>
              {profile.email && (
                <a href={`mailto:${profile.email}`} className={`${LINK} max-w-full text-2xl font-semibold sm:text-3xl`}>
                  {profile.email}
                </a>
              )}
              {mainButton("bg-[#3d0f3a] text-[#fff0f6] hover:bg-[#7a1f6b]")}
            </>
          )}
          <div className="flex max-w-full flex-wrap justify-center gap-x-8 gap-y-3 text-lg font-semibold">
            <p className="min-w-0">© {name}</p>
            {otherLinks.map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noreferrer" className={`${LINK} min-w-0`}>
                {l.label || prettyUrl(l.url)}
              </a>
            ))}
          </div>
        </div>
        <FlowerBed className="relative mt-16 h-80 w-full sm:h-[30rem]" />
      </footer>
    </div>
  )
}
