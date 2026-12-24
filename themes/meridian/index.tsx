/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { CSSProperties, ReactNode } from "react"
import { Spectral } from "next/font/google"
import type { ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"
import { Constellation, Moon, StarChart, StarTrails } from "./sky"
import styles from "./meridian.module.css"

const spectral = Spectral({ weight: ["300", "400"], style: ["normal", "italic"], preload: false, variable: "--font-meridian" })

export const meta: ThemeMeta = {
  id: "meridian",
  name: "Meridian",
  description: "A star chart with your name at the pole and your skills as stars.",
  author: "Land",
  swatch: ["#1a2775", "#eef1ff", "#ffc188"],
}

const LINK = "underline decoration-[#8fa2f2] decoration-1 underline-offset-[6px] transition-colors hover:text-[#ffd9a8] hover:decoration-current"

// Where skills sit on the opening chart, going around the name. Same units as the chart: -600 to 600 from the pole.
const SPOTS = [
  [-330, -205],
  [-230, -335],
  [-80, -385],
  [70, -325],
  [225, -350],
  [340, -215],
  [365, 160],
  [285, 265],
  [130, 370],
  [-60, 325],
  [-235, 300],
  [-370, 140],
] as const
/** The chart runs a little past the first screen, top and bottom. */
const CHART = "absolute top-[max(50svh,23rem)] left-1/2 lg:top-1/2 size-[max(124svh,64rem)] max-w-none -translate-1/2"
const STAR_COLORS = ["#ffc188", "#ffffff", "#bcd4ff", "#ffeab8", "#ff9f7a"]

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="text-5xl font-light tracking-tight sm:text-7xl">{children}</h2>
}

/** Long names get smaller type so they stay inside the chart. */
function nameSize(name: string) {
  if (name.length <= 16) return "text-6xl sm:text-8xl lg:text-[8.5rem]"
  if (name.length <= 32) return "text-5xl sm:text-7xl lg:text-8xl"
  return "text-4xl sm:text-6xl"
}

export default function MeridianTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)
  const name = profile.name || "Your name"

  const charted = skills.slice(0, SPOTS.length)
  const uncharted = skills.slice(SPOTS.length)
  const spots = charted.map((_, i) => SPOTS[Math.floor((i * SPOTS.length) / charted.length)]!)

  return (
    <div
      className={`${spectral.variable} min-h-screen overflow-x-clip bg-[#1a2775] font-[family-name:var(--font-meridian)] text-lg wrap-break-word text-[#eef1ff] antialiased`}
    >
      <header className="relative flex min-h-[max(100svh,46rem)] flex-col items-center justify-center px-6 py-24">
        <StarChart className={CHART} />

        <div className="relative flex w-full max-w-3xl flex-col items-center gap-6 text-center">
          {profile.avatar && <img src={profile.avatar} alt="" className="size-24 rounded-full border border-[#c6d1ff] object-cover" />}
          <h1 className={`max-w-full leading-[0.92] font-light tracking-tight text-balance ${nameSize(name)}`}>{name}</h1>
          {profile.headline && <p className="max-w-md text-xl leading-snug text-balance italic sm:text-2xl">{profile.headline}</p>}
          {profile.location && <p className="text-[#c6d1ff]">{profile.location}</p>}
        </div>

        {charted.length > 0 && (
          <>
            <svg aria-hidden viewBox="-600 -600 1200 1200" className={`${CHART} hidden lg:block`}>
              {/* Two figures, above and below, so no line crosses the name. */}
              <path
                d={spots.map(([x, y], i) => `${i > 0 && spots[i - 1]![1] < 0 === y < 0 ? "L" : "M"}${x} ${y}`).join("")}
                fill="none"
                stroke="#ffd9a8"
                strokeWidth="1.4"
              />
            </svg>
            {/* A wrapped list on small screens, a constellation around the name on large ones. */}
            <ul
              aria-label="Skills"
              className="relative mt-14 flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-3 lg:absolute lg:top-1/2 lg:left-1/2 lg:mt-0 lg:block lg:size-[max(124svh,64rem)] lg:max-w-none lg:-translate-1/2"
            >
              {skills.map((s, i) => {
                const spot = spots[i]
                return (
                  <li
                    key={i}
                    style={spot && ({ "--x": `${50 + spot[0] / 12}%`, "--y": `${50 + spot[1] / 12}%` } as CSSProperties)}
                    className={`flex min-w-0 items-center gap-2 italic lg:absolute lg:top-[var(--y)] lg:left-[var(--x)] lg:w-44 lg:-translate-x-1/2 lg:-translate-y-2.5 lg:flex-col lg:gap-1 lg:text-center lg:text-xl lg:leading-tight ${spot ? "" : "lg:hidden"}`}
                  >
                    <svg aria-hidden viewBox="-10 -10 20 20" className="size-4 shrink-0 overflow-visible lg:size-5" fill={STAR_COLORS[i % STAR_COLORS.length]}>
                      <circle r="13" opacity="0.18" />
                      <path d="M0-10C1-2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z" />
                    </svg>
                    <span className="max-w-full min-w-0 lg:[text-shadow:0_0_5px_#22328a,0_0_5px_#22328a,0_0_10px_#22328a]">{s}</span>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </header>

      <main className="relative mx-auto max-w-6xl space-y-32 px-6 py-24 sm:space-y-44 sm:px-10 sm:py-36">
        {(profile.bio || uncharted.length > 0) && (
          <section className="mx-auto max-w-4xl space-y-8">
            {profile.bio && (
              <p
                className={`font-light whitespace-pre-line ${profile.bio.length <= 420 ? "text-3xl leading-snug sm:text-[2.6rem] sm:leading-[1.3]" : "text-xl leading-relaxed sm:text-2xl sm:leading-relaxed"}`}
              >
                {profile.bio}
              </p>
            )}
            {uncharted.length > 0 && <p className="hidden text-xl leading-relaxed text-[#c6d1ff] italic lg:block">{uncharted.join(", ")}</p>}
          </section>
        )}

        {experience.length > 0 && (
          <section className="space-y-16">
            <Heading>Experience</Heading>
            {/* The moon waxes with every job: the latest one is full. */}
            <ol className="space-y-16 sm:space-y-20">
              {experience.map((e, i) => (
                <li key={i} className="grid gap-x-14 gap-y-6 sm:grid-cols-[10rem_1fr]">
                  <Moon id={`meridian-moon-${i}`} lit={experience.length === 1 ? 1 : 1 - (i / (experience.length - 1)) * 0.78} className="size-24 sm:size-40" />
                  <div className="min-w-0 space-y-3 self-center">
                    <h3 className="text-3xl leading-tight sm:text-4xl">{e.role || e.company}</h3>
                    <p className="text-xl text-[#ffd9a8] italic">
                      {[e.role && e.company, e.location, formatRange(e.start, e.end)].filter(Boolean).join(", ")}
                    </p>
                    {e.description && <p className="max-w-2xl leading-relaxed whitespace-pre-line text-[#d7deff]">{e.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {projects.length > 0 && (
          <section className="space-y-16">
            <Heading>Projects</Heading>
            <div className="grid gap-x-10 gap-y-20 md:grid-cols-2">
              {projects.map((p, i) => (
                <article key={i} className={`min-w-0 space-y-6 md:even:translate-y-24 md:last:odd:col-span-2 md:last:odd:mx-auto md:last:odd:w-[calc(50%-1.25rem)] ${styles.card}`}>
                  {/* Round, like the view through an eyepiece. */}
                  <div className="aspect-square overflow-hidden rounded-full border border-[#8fa2f2] bg-[#121c5c] outline outline-offset-8 outline-[#8fa2f2]/40">
                    {p.image ? (
                      <img src={p.image} alt={p.name} className="size-full object-cover" />
                    ) : (
                      <Constellation index={i} className="size-full" />
                    )}
                  </div>
                  <div className="mx-auto max-w-md space-y-3 pt-4 text-center">
                    <h3 className="text-3xl leading-tight sm:text-4xl">
                      {p.url ? (
                        <a href={p.url} target="_blank" rel="noreferrer" className={LINK}>
                          {p.name}
                        </a>
                      ) : (
                        p.name
                      )}
                    </h3>
                    {p.description && <p className="leading-relaxed whitespace-pre-line text-[#d7deff]">{p.description}</p>}
                    {p.tags.length > 0 && <p className="text-[#ffd9a8] italic">{p.tags.join(", ")}</p>}
                  </div>
                </article>
              ))}
            </div>
            {projects.length % 2 === 0 && <div aria-hidden className="hidden h-8 md:block" />}
          </section>
        )}

        {education.length > 0 && (
          <section className="grid gap-x-14 gap-y-10 md:grid-cols-2">
            <Heading>Education</Heading>
            <ul className="space-y-8 md:pt-3">
              {education.map((e, i) => (
                <li key={i} className="min-w-0">
                  <h3 className="text-2xl leading-tight sm:text-3xl">{e.degree || e.school}</h3>
                  <p className="mt-2 text-xl text-[#ffd9a8] italic">
                    {[e.degree && e.school, formatRange(e.start, e.end)].filter(Boolean).join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="relative overflow-clip bg-[linear-gradient(#1a2775,#0e1647)]">
        <StarTrails className="absolute inset-0 size-full" />
        <div className="relative flex min-h-[44rem] flex-col items-center justify-end gap-8 bg-[radial-gradient(60%_60%_at_50%_100%,#0e1647_30%,transparent)] px-6 pb-16 text-center">
          {profile.email && (
            <a href={`mailto:${profile.email}`} className={`${LINK} max-w-full text-3xl font-light sm:text-6xl`}>
              {profile.email}
            </a>
          )}
          {links.length > 0 && (
            <ul className="flex max-w-full flex-wrap justify-center gap-x-8 gap-y-3 text-xl italic">
              {links.map((l, i) => (
                <li key={i} className="min-w-0">
                  <a href={l.url} target="_blank" rel="noreferrer" className={LINK}>
                    {l.label || prettyUrl(l.url)}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </footer>
    </div>
  )
}
