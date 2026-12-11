/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { ReactNode } from "react"
import type { ThemeMeta, ThemeProps } from "../types"
import { formatRange, initials, prettyUrl, visible } from "../utils"

export const meta: ThemeMeta = {
  id: "minimal",
  name: "Minimal",
  description: "Clean single column. Lets the words do the work.",
  author: "Land",
  swatch: ["#ffffff", "#171717", "#16a34a"],
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 sm:grid-cols-[8rem_1fr] sm:gap-8">
      <h2 className="text-xs font-medium tracking-widest text-neutral-400 uppercase sm:pt-1">{title}</h2>
      <div className="space-y-6">{children}</div>
    </section>
  )
}

export default function MinimalTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)

  return (
    <div className="min-h-screen bg-white font-sans text-neutral-900 antialiased">
      <main className="mx-auto max-w-2xl space-y-14 px-6 py-16 sm:py-24">
        <header className="space-y-6">
          {profile.avatar ? (
            <img src={profile.avatar} alt="" className="size-16 rounded-full object-cover" />
          ) : profile.name ? (
            <div className="grid size-16 place-items-center rounded-full bg-neutral-100 text-lg font-medium text-neutral-500">
              {initials(profile.name)}
            </div>
          ) : null}
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">{profile.name || "Your name"}</h1>
            {profile.headline && <p className="text-lg text-neutral-500">{profile.headline}</p>}
            {(profile.location || profile.email) && (
              <p className="text-sm text-neutral-400">
                {[profile.location, profile.email].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          {links.length > 0 && (
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {links.map((l, i) => (
                <li key={i}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="text-green-700 underline-offset-4 hover:underline">
                    {l.label || prettyUrl(l.url)}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </header>

        {profile.bio && (
          <Section title="About">
            <p className="leading-relaxed whitespace-pre-line text-neutral-700">{profile.bio}</p>
          </Section>
        )}

        {experience.length > 0 && (
          <Section title="Experience">
            {experience.map((e, i) => (
              <div key={i} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-medium">
                    {e.role}
                    {e.company && <span className="text-neutral-500"> at {e.company}</span>}
                  </h3>
                  <span className="text-sm text-neutral-400 tabular-nums">{formatRange(e.start, e.end)}</span>
                </div>
                {e.location && <p className="text-sm text-neutral-400">{e.location}</p>}
                {e.description && <p className="leading-relaxed whitespace-pre-line text-neutral-600">{e.description}</p>}
              </div>
            ))}
          </Section>
        )}

        {projects.length > 0 && (
          <Section title="Projects">
            {projects.map((p, i) => (
              <div key={i} className="space-y-2">
                {p.image && <img src={p.image} alt="" className="aspect-video w-full rounded-lg object-cover" />}
                <h3 className="font-medium">
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                      {p.name} <span className="text-neutral-400">↗</span>
                    </a>
                  ) : (
                    p.name
                  )}
                </h3>
                {p.description && <p className="leading-relaxed text-neutral-600">{p.description}</p>}
                {p.tags.length > 0 && (
                  <p className="text-sm text-neutral-400">{p.tags.join(" · ")}</p>
                )}
              </div>
            ))}
          </Section>
        )}

        {education.length > 0 && (
          <Section title="Education">
            {education.map((e, i) => (
              <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-4">
                <div>
                  <h3 className="font-medium">{e.school}</h3>
                  {e.degree && <p className="text-neutral-500">{e.degree}</p>}
                </div>
                <span className="text-sm text-neutral-400 tabular-nums">{formatRange(e.start, e.end)}</span>
              </div>
            ))}
          </Section>
        )}

        {skills.length > 0 && (
          <Section title="Skills">
            <p className="leading-relaxed text-neutral-700">{skills.join(", ")}</p>
          </Section>
        )}
      </main>
    </div>
  )
}
