/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { ReactNode } from "react"
import { Fraunces } from "next/font/google"
import type { ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"

// Themes may load their own fonts with next/font.
const serif = Fraunces({ subsets: ["latin"], variable: "--font-editorial" })

export const meta: ThemeMeta = {
  id: "editorial",
  name: "Editorial",
  description: "Big serif type on warm paper, like a magazine profile.",
  author: "Land",
  swatch: ["#f5f1e8", "#1c1917", "#b45309"],
}

function Section({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-stone-300 pt-8">
      <h2 className="mb-8 flex items-baseline gap-4 font-[family-name:var(--font-editorial)] text-3xl">
        <span className="text-base text-amber-700 tabular-nums">{String(index).padStart(2, "0")}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function EditorialTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)

  // Number only the sections that actually render.
  let n = 0
  const next = () => ++n

  return (
    <div className={`${serif.variable} min-h-screen bg-[#f5f1e8] text-stone-900 antialiased`}>
      <main className="mx-auto max-w-5xl space-y-20 px-6 py-16 sm:px-10 sm:py-24">
        <header className="grid items-end gap-10 md:grid-cols-[1fr_auto]">
          <div className="space-y-6">
            {profile.location && (
              <p className="text-sm tracking-[0.2em] text-amber-700 uppercase">{profile.location}</p>
            )}
            <h1 className="font-[family-name:var(--font-editorial)] text-5xl leading-[0.95] font-medium tracking-tight sm:text-7xl md:text-8xl">
              {profile.name || "Your name"}
            </h1>
            {profile.headline && (
              <p className="max-w-xl font-[family-name:var(--font-editorial)] text-2xl text-stone-600 italic">
                {profile.headline}
              </p>
            )}
          </div>
          {profile.avatar && (
            <img
              src={profile.avatar}
              alt=""
              className="aspect-[4/5] w-40 object-cover grayscale sm:w-52"
            />
          )}
        </header>

        {(links.length > 0 || profile.email) && (
          <nav className="flex flex-wrap gap-x-8 gap-y-3 border-y border-stone-900 py-4 text-sm">
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="hover:text-amber-700">
                {profile.email}
              </a>
            )}
            {links.map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noreferrer" className="hover:text-amber-700">
                {l.label || prettyUrl(l.url)} ↗
              </a>
            ))}
          </nav>
        )}

        {profile.bio && (
          <Section index={next()} title="About">
            <p className="max-w-3xl font-[family-name:var(--font-editorial)] text-xl leading-relaxed whitespace-pre-line first-letter:float-left first-letter:mr-3 first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-amber-700">
              {profile.bio}
            </p>
          </Section>
        )}

        {projects.length > 0 && (
          <Section index={next()} title="Selected work">
            <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {projects.map((p, i) => {
                const body = (
                  <>
                    {p.image ? (
                      <img src={p.image} alt="" className="mb-4 aspect-[4/3] w-full object-cover" />
                    ) : (
                      <div className="mb-4 grid aspect-[4/3] w-full place-items-center bg-stone-200 font-[family-name:var(--font-editorial)] text-6xl text-stone-400 italic">
                        {p.name.charAt(0)}
                      </div>
                    )}
                    <h3 className="font-[family-name:var(--font-editorial)] text-2xl group-hover:text-amber-700">
                      {p.name}
                    </h3>
                    {p.description && <p className="mt-2 leading-relaxed text-stone-600">{p.description}</p>}
                    {p.tags.length > 0 && (
                      <p className="mt-3 text-xs tracking-widest text-stone-500 uppercase">{p.tags.join(" / ")}</p>
                    )}
                  </>
                )
                return p.url ? (
                  <a key={i} href={p.url} target="_blank" rel="noreferrer" className="group block">
                    {body}
                  </a>
                ) : (
                  <div key={i}>{body}</div>
                )
              })}
            </div>
          </Section>
        )}

        {experience.length > 0 && (
          <Section index={next()} title="Experience">
            <div className="divide-y divide-stone-300">
              {experience.map((e, i) => (
                <div key={i} className="grid gap-2 py-6 first:pt-0 md:grid-cols-[12rem_1fr]">
                  <p className="text-sm text-stone-500 tabular-nums">{formatRange(e.start, e.end)}</p>
                  <div className="space-y-2">
                    <h3 className="font-[family-name:var(--font-editorial)] text-2xl">
                      {e.role}
                      {e.company && <span className="text-stone-500 italic">, {e.company}</span>}
                    </h3>
                    {e.location && <p className="text-sm text-stone-500">{e.location}</p>}
                    {e.description && (
                      <p className="max-w-2xl leading-relaxed whitespace-pre-line text-stone-700">{e.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {(education.length > 0 || skills.length > 0) && (
          <div className="grid gap-16 md:grid-cols-2">
            {education.length > 0 && (
              <Section index={next()} title="Education">
                <div className="space-y-5">
                  {education.map((e, i) => (
                    <div key={i}>
                      <h3 className="font-[family-name:var(--font-editorial)] text-xl">{e.school}</h3>
                      <p className="text-stone-600">
                        {[e.degree, formatRange(e.start, e.end)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </Section>
            )}
            {skills.length > 0 && (
              <Section index={next()} title="Skills">
                <ul className="flex flex-wrap gap-2">
                  {skills.map((s, i) => (
                    <li key={i} className="rounded-full border border-stone-400 px-3 py-1 text-sm">
                      {s}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>
        )}

        <footer className="border-t border-stone-900 pt-6 text-sm text-stone-500">
          © {profile.name || "Your name"}
        </footer>
      </main>
    </div>
  )
}
