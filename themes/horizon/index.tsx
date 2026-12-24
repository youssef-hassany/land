/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { ReactNode } from "react"
import { National_Park } from "next/font/google"
import type { PortfolioData, ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"
import { Contours, Hills, Lake, Postcard, Sunrise } from "./scene"

const sign = National_Park({ preload: false, variable: "--font-horizon" })

export const meta: ThemeMeta = {
  id: "horizon",
  name: "Horizon",
  description: "A mountain landscape that goes from sunrise to sunset as you scroll.",
  author: "Land",
  swatch: ["#f9cf9f", "#173f38", "#c46f7c"],
}

const LINK = "underline decoration-2 underline-offset-4 transition-colors"

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{children}</h2>
}

/** Long names get smaller type so the mountains stay in view. */
function nameSize(name: string) {
  if (name.length <= 14) return "text-6xl sm:text-8xl lg:text-9xl"
  if (name.length <= 28) return "text-5xl sm:text-7xl lg:text-8xl"
  return "text-4xl sm:text-6xl"
}

function Project({ project, index, wide }: { project: PortfolioData["projects"][number]; index: number; wide: boolean }) {
  const picture = `w-full rounded-2xl object-cover ${wide ? "aspect-[4/3] sm:aspect-[21/9]" : "aspect-[4/3]"}`
  return (
    <article className={`min-w-0 space-y-5 ${wide ? "sm:col-span-2" : ""}`}>
      {project.image ? (
        <img src={project.image} alt={project.name} className={picture} />
      ) : (
        <Postcard index={index} seed={project.name} className={picture} />
      )}
      <div className="max-w-2xl space-y-2">
        <h3 className="text-2xl font-bold sm:text-3xl">
          {project.url ? (
            <a href={project.url} target="_blank" rel="noreferrer" className={`${LINK} decoration-[#c4505f] hover:text-[#a53a4b]`}>
              {project.name}
            </a>
          ) : (
            project.name
          )}
        </h3>
        {project.description && <p className="text-lg leading-relaxed whitespace-pre-line">{project.description}</p>}
        {project.tags.length > 0 && <p className="font-semibold text-[#2f6355]">{project.tags.join(", ")}</p>}
      </div>
    </article>
  )
}

export default function HorizonTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)
  const name = profile.name || "Your name"
  const hasGround = !!profile.bio || experience.length > 0 || education.length > 0 || skills.length > 0

  return (
    <div
      className={`${sign.variable} flex min-h-screen flex-col overflow-x-clip bg-[#173f38] font-[family-name:var(--font-horizon)] wrap-break-word text-[#17332e] antialiased`}
    >
      <header className="relative flex min-h-[max(100svh,46rem,50vw)] flex-col overflow-clip bg-[linear-gradient(#84bcc6,#cfe0c9_28%,#fbdca6_46%,#f7b98d_62%)]">
        <Sunrise className="absolute inset-0 size-full" />
        <div className="relative mx-auto w-full max-w-7xl px-6 pt-14 pb-80 sm:px-10 sm:pt-20">
          <div className="flex max-w-5xl flex-col gap-6">
            {profile.avatar && (
              <img src={profile.avatar} alt="" className="size-20 rounded-full border-4 border-[#fffaf0] object-cover sm:size-24" />
            )}
            <h1 className={`leading-[0.92] font-extrabold tracking-tight text-balance ${nameSize(name)}`}>{name}</h1>
            {profile.headline && <p className="max-w-xl text-xl leading-snug font-semibold text-balance sm:text-2xl">{profile.headline}</p>}
            {profile.location && <p className="text-lg font-medium">{profile.location}</p>}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {hasGround && (
          <div className="relative overflow-clip bg-[#173f38] text-[#e9f1dc]">
            <Contours className="absolute -top-20 -right-72 w-[62rem] max-w-none text-[#2b5c50]" />
            <div className="relative mx-auto max-w-7xl space-y-24 px-6 pt-20 pb-28 sm:space-y-32 sm:px-10 sm:pt-28 sm:pb-36">
              {profile.bio && (
                <p
                  className={`max-w-4xl leading-snug font-medium whitespace-pre-line ${profile.bio.length <= 420 ? "text-2xl sm:text-4xl sm:leading-snug" : "text-xl sm:text-2xl sm:leading-relaxed"}`}
                >
                  {profile.bio}
                </p>
              )}

              {experience.length > 0 && (
                <section className="space-y-12">
                  <Heading>Experience</Heading>
                  {/* A marked trail, with a waypoint for every job. */}
                  <ol className="max-w-4xl">
                    {experience.map((e, i) => (
                      <li key={i} className="relative pb-14 pl-12 last:pb-0 sm:pl-16">
                        {i < experience.length - 1 && (
                          <span aria-hidden className="absolute top-9 bottom-0 left-[11px] border-l-[3px] border-dashed border-[#f7b98d]" />
                        )}
                        <span
                          aria-hidden
                          className={`absolute top-1.5 left-0 size-6 rounded-full border-[3px] border-[#f7b98d] ${e.end ? "" : "bg-[#f7b98d]"}`}
                        />
                        <div className="space-y-2">
                          <h3 className="text-2xl font-bold sm:text-3xl">{e.role || e.company}</h3>
                          <p className="text-lg font-semibold text-[#f7c79f]">
                            {[e.role && e.company, e.location, formatRange(e.start, e.end)].filter(Boolean).join(", ")}
                          </p>
                          {e.description && (
                            <p className="max-w-2xl text-lg leading-relaxed whitespace-pre-line text-[#cfe0c9]">{e.description}</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {(skills.length > 0 || education.length > 0) && (
                <div className="grid gap-20 md:grid-cols-2">
                  {skills.length > 0 && (
                    <section className="min-w-0 space-y-8">
                      <Heading>Skills</Heading>
                      <ul className="grid gap-x-8 gap-y-3 text-xl font-medium sm:grid-cols-2">
                        {skills.map((s, i) => (
                          <li key={i} className="flex min-w-0 gap-3">
                            <svg aria-hidden viewBox="0 0 20 20" className="mt-1 size-5 shrink-0 fill-[#f7b98d]">
                              <path d="M10 2 19 18H1Z" />
                            </svg>
                            <span className="min-w-0">{s}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {education.length > 0 && (
                    <section className="min-w-0 space-y-8">
                      <Heading>Education</Heading>
                      <ul className="space-y-6">
                        {education.map((e, i) => (
                          <li key={i}>
                            <h3 className="text-xl font-bold sm:text-2xl">{e.degree || e.school}</h3>
                            <p className="mt-1 text-lg text-[#cfe0c9]">
                              {[e.degree && e.school, formatRange(e.start, e.end)].filter(Boolean).join(", ")}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {projects.length > 0 && (
          <section className="relative bg-[#cfe0c9]">
            <Hills className="absolute bottom-full left-0 -mb-px h-16 w-full text-[#cfe0c9] sm:h-28" />
            <div className="relative mx-auto max-w-7xl space-y-12 px-6 pt-10 pb-24 sm:px-10 sm:pt-14">
              <Heading>Projects</Heading>
              <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2">
                {projects.map((p, i) => (
                  <Project key={i} project={p} index={i} wide={i === 0 && projects.length % 2 === 1} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="relative overflow-clip bg-[linear-gradient(#cfe0c9,#fbdca6_20%,#f3a679_48%,#1d3a40_90%)]">
        <Lake className="absolute inset-x-0 bottom-0 h-[44rem] w-full sm:h-[52rem]" />
        <div className="relative mx-auto flex min-h-[56rem] max-w-7xl flex-col justify-between gap-96 px-6 pt-16 pb-10 sm:min-h-[66rem] sm:px-10 sm:pt-20">
          <div className="space-y-6">
            {profile.email && (
              <>
                <Heading>Get in touch</Heading>
                <a
                  href={`mailto:${profile.email}`}
                  className={`${LINK} inline-block max-w-full text-2xl font-semibold decoration-[#a53a4b] hover:text-[#8f2f40] sm:text-4xl`}
                >
                  {profile.email}
                </a>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4 text-lg font-semibold text-[#fff3dc]">
            <p className="min-w-0">{name}</p>
            {links.length > 0 && (
              <ul className="flex min-w-0 flex-wrap gap-x-8 gap-y-3">
                {links.map((l, i) => (
                  <li key={i} className="min-w-0">
                    <a href={l.url} target="_blank" rel="noreferrer" className={`${LINK} decoration-[#f7b98d] hover:text-[#f7b98d]`}>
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
