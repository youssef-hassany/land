/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { CSSProperties, ReactNode } from "react"
import { Dela_Gothic_One, Familjen_Grotesk } from "next/font/google"
import type { PortfolioData, ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"
import { CoverArt, Record, RoundText, SLEEVES } from "./art"
import styles from "./long-play.module.css"

const display = Dela_Gothic_One({ weight: "400", preload: false, variable: "--font-long-play" })
const body = Familjen_Grotesk({ preload: false, variable: "--font-long-play-body" })

export const meta: ThemeMeta = {
  id: "long-play",
  name: "Long Play",
  description: "Your work as a record collection, with a disc that spins.",
  author: "Land",
  swatch: ["#f7b500", "#15110f", "#e23a2e"],
}

const DISPLAY = "font-[family-name:var(--font-long-play)] font-normal"
const LINK = "underline decoration-2 underline-offset-4 hover:decoration-4"

function Heading({ children }: { children: ReactNode }) {
  return <h2 className={`${DISPLAY} text-4xl leading-none sm:text-6xl`}>{children}</h2>
}

/** The name has to fit on the sleeve, whatever its length. */
function nameSize(name: string) {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length))
  if (longest > 14 || name.length > 40) return "text-[7cqw]"
  if (longest > 9 || name.length > 22) return "text-[9.5cqw]"
  if (longest > 7) return "text-[13cqw]"
  return "text-[17cqw]"
}

function Album({ project, index }: { project: PortfolioData["projects"][number]; index: number }) {
  const [ground, label] = SLEEVES[index % SLEEVES.length]!
  return (
    <article className={`min-w-0 space-y-6 ${styles.record}`}>
      {/* The gap on the right is where the disc slides out. */}
      <div className="relative mr-[14%] aspect-square">
        <div className={`absolute inset-[2%] ${styles.peek}`}>
          <Record label={label} />
        </div>
        <div className="absolute inset-0 overflow-hidden shadow-[0_14px_30px_rgb(60_30_0/0.3)]" style={{ background: ground }}>
          {project.image ? (
            <img src={project.image} alt={project.name} className="size-full object-cover" />
          ) : (
            <CoverArt index={index} seed={project.name} className="size-full" />
          )}
        </div>
      </div>
      <div className="mr-[14%] space-y-2">
        <h3 className={`${DISPLAY} text-2xl leading-tight`}>
          {project.url ? (
            <a href={project.url} target="_blank" rel="noreferrer" className={LINK}>
              {project.name}
            </a>
          ) : (
            project.name
          )}
        </h3>
        {project.description && <p className="text-lg leading-snug whitespace-pre-line">{project.description}</p>}
        {project.tags.length > 0 && <p className="font-semibold">{project.tags.join(", ")}</p>}
      </div>
    </article>
  )
}

export default function LongPlayTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)
  const name = profile.name || "Your name"
  const crowded = !!profile.avatar || profile.headline.length > 45
  const hasBackCover = experience.length > 0 || education.length > 0 || skills.length > 0

  return (
    <div
      className={`${display.variable} ${body.variable} min-h-screen overflow-x-clip bg-[#f7b500] font-[family-name:var(--font-long-play-body)] wrap-break-word text-[#15110f] antialiased`}
    >
      <header className="mx-auto max-w-[90rem] px-5 pt-5 pb-20 sm:px-10 sm:pt-10 sm:pb-28">
        {/* A sleeve with the record halfway out. On phones the record comes out at the bottom. */}
        <div className="relative pb-[46%] lg:pr-[34%] lg:pb-0">
          <div
            className={`absolute right-[4%] bottom-0 w-[92%] lg:top-[3%] lg:right-0 lg:bottom-auto lg:w-[62%] ${styles.disc}`}
            style={{ "--tucked": "-52%" } as CSSProperties}
          >
            <Record label="#ff9fb2" spinning>
              <RoundText id="long-play-label" text={`${name.slice(0, 34)} ★ ${name.slice(0, 34)} ★ `} className={DISPLAY} />
            </Record>
          </div>
          <div className="@container relative flex aspect-square flex-col justify-between gap-[5cqw] bg-[#e23a2e] p-[5%] text-[#fff6e0] shadow-[0_24px_60px_rgb(60_30_0/0.4)]">
            <svg aria-hidden viewBox="0 0 300 300" preserveAspectRatio="xMaxYMax" className="absolute inset-0 size-full">
              {/* A photo or a long tagline needs more room, so the rainbow gets smaller. */}
              {(crowded ? [132, 111, 90, 69, 48, 27] : [190, 160, 130, 100, 70, 40]).map((r, i) => (
                <circle key={r} cx="300" cy="300" r={r} fill={["#15110f", "#ff9fb2", "#e23a2e", "#f7b500", "#15110f", "#fff6e0"][i]} />
              ))}
            </svg>
            <h1 className={`${DISPLAY} relative leading-[0.98] ${nameSize(name)}`}>{name}</h1>
            <div className={`relative flex flex-col gap-[3cqw] ${crowded ? "max-w-[52%]" : "max-w-[35%]"}`}>
              {profile.avatar && <img src={profile.avatar} alt="" className="size-[22cqw] object-cover" />}
              {profile.headline && <p className="text-[max(1rem,3.4cqw)] leading-tight font-semibold">{profile.headline}</p>}
              {profile.location && <p className="text-[max(0.875rem,2.2cqw)] leading-tight">{profile.location}</p>}
            </div>
          </div>
        </div>
      </header>

      <main>
        {profile.bio && (
          <section className="mx-auto max-w-[90rem] px-5 pb-24 sm:px-10 sm:pb-36">
            <p
              className={`max-w-5xl font-medium whitespace-pre-line ${profile.bio.length <= 420 ? "text-3xl leading-tight sm:text-5xl sm:leading-[1.15]" : "text-xl leading-normal sm:text-2xl sm:leading-normal"}`}
            >
              {profile.bio}
            </p>
          </section>
        )}

        {projects.length > 0 && (
          <section className="mx-auto max-w-[90rem] space-y-12 px-5 pb-28 sm:px-10 sm:pb-40">
            <Heading>Projects</Heading>
            <div className="grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p, i) => (
                <Album key={i} project={p} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* The back cover: a track list, then the credits. */}
        {hasBackCover && (
          <section className="mx-auto max-w-[90rem] px-5 pb-28 sm:px-10 sm:pb-40">
            <div className="space-y-20 bg-[#fff6e0] p-6 shadow-[0_24px_60px_rgb(60_30_0/0.3)] sm:p-14">
              {experience.length > 0 && (
                <div className="space-y-10">
                  <Heading>Experience</Heading>
                  <ol>
                    {experience.map((e, i) => (
                      <li key={i} className="grid gap-x-8 gap-y-2 border-t-4 border-[#15110f] py-6 sm:grid-cols-[4rem_1fr_auto]">
                        <span aria-hidden className={`${DISPLAY} hidden text-4xl leading-none text-[#e23a2e] sm:block`}>
                          {i + 1}
                        </span>
                        <div className="min-w-0 space-y-2">
                          <h3 className={`${DISPLAY} text-2xl leading-tight sm:text-3xl`}>{e.role || e.company}</h3>
                          {((e.role && e.company) || e.location) && (
                            <p className="text-lg font-semibold">{[e.role && e.company, e.location].filter(Boolean).join(", ")}</p>
                          )}
                          {e.description && <p className="max-w-2xl text-lg leading-snug whitespace-pre-line">{e.description}</p>}
                        </div>
                        <p className="text-lg font-semibold tabular-nums sm:pt-1.5">{formatRange(e.start, e.end)}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {(skills.length > 0 || education.length > 0) && (
                <div className="grid gap-14 lg:grid-cols-[3fr_2fr]">
                  {skills.length > 0 && (
                    <div className="min-w-0 space-y-6">
                      <h2 className={`${DISPLAY} text-3xl`}>Skills</h2>
                      <p className="text-2xl leading-snug font-semibold text-[#c22a1f] sm:text-4xl sm:leading-tight">{skills.join(", ")}</p>
                    </div>
                  )}
                  {education.length > 0 && (
                    <div className="min-w-0 space-y-6">
                      <h2 className={`${DISPLAY} text-3xl`}>Education</h2>
                      <ul className="space-y-5 text-lg">
                        {education.map((e, i) => (
                          <li key={i}>
                            <h3 className="text-xl font-bold">{e.degree || e.school}</h3>
                            <p>{[e.degree && e.school, formatRange(e.start, e.end)].filter(Boolean).join(", ")}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* The edge of one giant record. */}
      <footer className="relative overflow-clip pt-10">
        <div className="absolute top-10 left-1/2 aspect-square w-[max(150vw,70rem)] -translate-x-1/2 rounded-full bg-[repeating-radial-gradient(circle,#15110f_0_7px,#2b2522_7px_9px)]" />
        <div className="relative flex min-h-[34rem] flex-col items-center justify-end gap-8 px-5 pt-40 pb-16 text-center text-[#fff6e0]">
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              className={`${DISPLAY} max-w-full bg-[#15110f] px-4 py-2 leading-tight text-[#ff9fb2] transition-colors hover:text-[#f7b500] ${profile.email.length > 26 ? "text-lg sm:text-4xl" : "text-2xl sm:text-6xl"}`}
            >
              {profile.email}
            </a>
          )}
          <div className="flex max-w-full flex-wrap justify-center gap-x-8 gap-y-3 bg-[#15110f] px-4 py-2 text-xl font-semibold">
            <p className="min-w-0">{name}</p>
            {links.map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noreferrer" className={`${LINK} min-w-0`}>
                {l.label || prettyUrl(l.url)}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
