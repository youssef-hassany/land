/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { ReactNode } from "react"
import { Jost, Limelight } from "next/font/google"
import type { PortfolioData, ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"
import { Bell, Cloud, Facade, Flag, Key, LiftDial, View } from "./building"
import styles from "./grand.module.css"

const display = Limelight({ weight: "400", preload: false, variable: "--font-grand" })
const body = Jost({ preload: false, variable: "--font-grand-body" })

export const meta: ThemeMeta = {
  id: "grand",
  name: "Grand",
  description: "A pink seaside hotel for places people visit, with shutters that open.",
  author: "Land",
  swatch: ["#f5adb8", "#6b1230", "#e5a93d"],
  kind: "brand",
}

const DISPLAY = "font-[family-name:var(--font-grand)] font-normal"
const LINK = "underline decoration-2 underline-offset-4 hover:decoration-4"
const BUTTON =
  "inline-flex min-h-13 max-w-full items-center border-2 px-8 py-3 text-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"

function Heading({ children }: { children: ReactNode }) {
  return <h2 className={`${DISPLAY} text-center text-4xl leading-tight text-balance sm:text-6xl`}>{children}</h2>
}

/** The sign on the roof shrinks for long names. */
function signSize(name: string) {
  if (name.length <= 9) return "text-6xl sm:text-[min(10vw,8rem)]"
  if (name.length <= 16) return "text-5xl sm:text-[min(7.4vw,6rem)]"
  if (name.length <= 32) return "text-4xl sm:text-[min(5vw,3.75rem)]"
  return "text-2xl sm:text-4xl"
}

const SHUTTER =
  "absolute inset-y-0 w-1/2 border-[6px] border-[#14564d] bg-[#1c6e63] bg-[repeating-linear-gradient(#1c6e63_0_9px,#14564d_9px_12px)] backface-visible"

function Room({ project, index }: { project: PortfolioData["projects"][number]; index: number }) {
  return (
    <article className="flex min-w-0 flex-col items-center gap-8 text-center">
      <div className={`relative w-[54%] max-w-80 sm:w-[62%] ${styles.window}`}>
        <div className="relative aspect-[5/7] overflow-hidden rounded-t-full border-[10px] border-[#fff1e6] bg-[#fff1e6]">
          {project.image ? (
            <img src={project.image} alt={project.name} className="size-full object-cover" />
          ) : (
            <View index={index} className="size-full" />
          )}
        </div>
        <div aria-hidden className={`${SHUTTER} left-0 rounded-tl-full ${styles.left}`} />
        <div aria-hidden className={`${SHUTTER} right-0 rounded-tr-full ${styles.right}`} />
        <div aria-hidden className="absolute -inset-x-6 top-full h-4 bg-[#fff1e6] shadow-[0_8px_0_#e78d9d]" />
      </div>
      <div className="w-full max-w-md space-y-3 pt-6">
        <h3 className={`${DISPLAY} text-3xl leading-tight`}>
          {project.url ? (
            <a href={project.url} target="_blank" rel="noreferrer" className={LINK}>
              {project.name}
            </a>
          ) : (
            project.name
          )}
        </h3>
        {project.description && <p className="text-lg leading-relaxed whitespace-pre-line">{project.description}</p>}
        {project.tags.length > 0 && <p className="text-lg font-semibold">{project.tags.join(", ")}</p>}
      </div>
    </article>
  )
}

export default function GrandTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)
  const name = profile.name || "Your brand"
  // The first link is the brand's main call to action.
  const [mainLink, ...otherLinks] = links
  const hasContact = !!(mainLink || profile.email)

  const mainButton = (className: string) =>
    mainLink && (
      <a href={mainLink.url} target="_blank" rel="noreferrer" className={`${BUTTON} ${className}`}>
        <span className="truncate">{mainLink.label || prettyUrl(mainLink.url)}</span>
      </a>
    )

  return (
    <div
      className={`${display.variable} ${body.variable} min-h-screen overflow-x-clip bg-[#f5adb8] font-[family-name:var(--font-grand-body)] wrap-break-word text-[#6b1230] antialiased`}
    >
      <header className="relative flex min-h-[min(100svh,64rem)] flex-col justify-between gap-10 overflow-clip bg-[linear-gradient(#9fd3dc,#d9ece2_45%,#fde3cd)]">
        <Cloud className="absolute top-28 -left-16 w-56 sm:top-24 sm:left-[4%] sm:w-72" />
        <Cloud className="absolute top-52 -right-24 w-64 sm:top-40 sm:right-[3%] sm:w-80" />

        <div className="relative flex flex-col items-center gap-6 px-6 pt-10 text-center sm:pt-12">
          {profile.avatar && <img src={profile.avatar} alt="" className="h-16 max-w-48 object-contain" />}
          {profile.headline && <p className="max-w-2xl text-2xl leading-snug font-medium text-balance sm:text-3xl">{profile.headline}</p>}
          {mainButton("border-[#6b1230] bg-[#6b1230] text-[#fff1e6] hover:bg-[#b3264a]")}
        </div>

        <div className="relative flex flex-col items-center">
          {/* The rooftop sign, bolted to its frame */}
          <div className="relative z-10 -mb-[1.5%] flex max-w-full items-end px-4">
            <Flag className="mb-1 hidden h-36 shrink-0 -scale-x-100 md:block" />
            <div className="relative min-w-0 px-2 pb-8 sm:px-6 sm:pb-12">
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-10 sm:h-16 bg-[linear-gradient(#6b1230,#6b1230),repeating-linear-gradient(90deg,#6b1230_0_4px,transparent_4px_64px)] bg-[length:100%_4px,100%_100%] bg-[position:0_calc(100%-1.250rem),0_0] bg-no-repeat"
              />
              <h1
                className={`${DISPLAY} relative text-center leading-none text-balance text-[#b3264a] ${signSize(name)} ${name.length <= 32 ? "[text-shadow:1px_1px_#fff1e6,2px_2px_#fff1e6,3px_3px_#fff1e6,4px_4px_#6b1230,5px_5px_#6b1230,6px_6px_#6b1230]" : "[text-shadow:1px_1px_#fff1e6,2px_2px_#fff1e6]"}`}
              >
                {name}
              </h1>
            </div>
            <Flag className="mb-1 hidden h-36 shrink-0 md:block" />
          </div>
          <Facade className="aspect-[1440/640] min-h-[25rem] w-full" />
        </div>
      </header>

      <main>
        {projects.length > 0 && (
          <section className="mx-auto max-w-7xl space-y-16 px-6 py-24 sm:px-10 sm:py-32">
            <Heading>What we offer</Heading>
            <div className="grid gap-x-8 gap-y-20 sm:grid-cols-2">
              {projects.map((p, i) => (
                <div key={i} className="min-w-0 sm:last:odd:col-span-2">
                  <Room project={p} index={i} />
                </div>
              ))}
            </div>
          </section>
        )}

        {(profile.bio || skills.length > 0) && (
          <section className="relative overflow-clip bg-[#b3264a] text-[#fff1e6]">
            <div
              className={`relative mx-auto grid max-w-7xl items-center gap-16 px-6 pt-24 pb-24 sm:px-10 sm:pt-32 ${profile.bio && skills.length > 0 ? "lg:grid-cols-2" : ""}`}
            >
              {profile.bio && (
                <div className="mx-auto max-w-2xl min-w-0 space-y-8">
                  <h2 className={`${DISPLAY} text-4xl leading-tight sm:text-6xl`}>About us</h2>
                  <p
                    className={`whitespace-pre-line ${profile.bio.length <= 420 ? "text-xl leading-relaxed sm:text-2xl sm:leading-relaxed" : "text-lg leading-relaxed sm:text-xl sm:leading-relaxed"}`}
                  >
                    {profile.bio}
                  </p>
                </div>
              )}
              {skills.length > 0 && (
                // Highlights hang on the key board behind the reception desk.
                <ul
                  aria-label="Highlights"
                  className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-2 border-[10px] border-[#e5a93d] bg-[#e5a93d]"
                >
                  {skills.map((s, i) => (
                    <li key={i} className="flex min-w-0 flex-col items-center gap-4 bg-[#6b1230] px-4 pt-4 pb-7 text-center last:odd:col-span-2">
                      <Key className="h-24" />
                      <span className="max-w-full text-lg leading-snug font-medium sm:text-xl">{s}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {/* The lobby floor */}
            <div aria-hidden className="relative h-40 overflow-hidden [perspective:420px] sm:h-56">
              <div className="absolute inset-x-[-60%] top-0 h-[36rem] origin-top [transform:rotateX(62deg)] bg-[repeating-conic-gradient(#6b1230_0_25%,#fff1e6_0_50%)] bg-[length:140px_140px] bg-top" />
            </div>
          </section>
        )}

        {experience.length > 0 && (
          <section className="bg-[#fde3cd]">
            <div className="mx-auto max-w-6xl space-y-16 px-6 py-24 sm:px-10 sm:py-32">
              <LiftDial stops={experience.map((e) => e.start || e.end)} className="mx-auto w-full max-w-xl" />
              <Heading>Our story</Heading>
              <ol className="flex flex-wrap justify-center gap-x-10 gap-y-14">
                {experience.map((e, i) => (
                  <li key={i} className="w-full min-w-0 space-y-3 text-center sm:w-72">
                    {/* A milestone is a moment: no "– Present" when only the start is set. */}
                    {(e.start || e.end) && (
                      <p className={`${DISPLAY} text-3xl text-[#b3264a]`}>{e.end ? formatRange(e.start, e.end) : e.start}</p>
                    )}
                    <h3 className="text-2xl leading-tight font-semibold">{e.role || e.company}</h3>
                    {((e.role && e.company) || e.location) && (
                      <p className="text-lg font-medium">{[e.role && e.company, e.location].filter(Boolean).join(", ")}</p>
                    )}
                    {e.description && <p className="text-lg leading-relaxed whitespace-pre-line">{e.description}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="mx-auto max-w-6xl space-y-14 px-6 py-24 sm:px-10">
            <Heading>Recognition</Heading>
            <ul className="flex flex-wrap justify-center gap-6">
              {education.map((e, i) => (
                <li key={i} className="w-full min-w-0 space-y-2 border-4 border-double border-[#6b1230] bg-[#fff1e6] px-6 py-8 text-center sm:w-80">
                  <p className={`${DISPLAY} text-2xl leading-tight`}>{e.degree || e.school}</p>
                  {((e.degree && e.school) || e.end || e.start) && (
                    <p className="text-lg">{[e.degree && e.school, e.end || e.start].filter(Boolean).join(", ")}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="bg-[#6b1230] text-[#fff1e6]">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-6 pt-20 pb-12 text-center sm:px-10">
          {hasContact && (
            <>
              <Bell className="w-44 sm:w-56" />
              <p className={`${DISPLAY} text-4xl leading-tight sm:text-6xl`}>Get in touch</p>
              <div className="flex max-w-full flex-wrap items-center justify-center gap-4">
                {mainButton("border-[#e5a93d] bg-[#e5a93d] text-[#4a0b20] hover:border-[#fff1e6] hover:bg-[#fff1e6]")}
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className={`${BUTTON} border-[#e5a93d] hover:bg-[#b3264a]`}>
                    <span className="truncate">{profile.email}</span>
                  </a>
                )}
              </div>
            </>
          )}
          {profile.location && <p className="text-xl">{profile.location}</p>}
          <div className="flex max-w-full flex-wrap justify-center gap-x-8 gap-y-3 text-lg">
            <p className="min-w-0">© {name}</p>
            {otherLinks.map((l, i) => (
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
