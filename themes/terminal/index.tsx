/* eslint-disable @next/next/no-img-element -- user images come from any domain */
import type { ReactNode } from "react"
import { JetBrains_Mono } from "next/font/google"
import type { ThemeMeta, ThemeProps } from "../types"
import { formatRange, prettyUrl, visible } from "../utils"

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-terminal" })

export const meta: ThemeMeta = {
  id: "terminal",
  name: "Terminal",
  description: "Dark, monospaced and command-line flavored. Built for developers.",
  author: "Land",
  swatch: ["#0b0f0c", "#d1fae5", "#4ade80"],
}

function Command({ cmd, children }: { cmd: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <p>
        <span className="text-green-400">~</span>
        <span className="text-neutral-500"> $ </span>
        <span className="text-neutral-200">{cmd}</span>
      </p>
      <div className="border-l border-neutral-800 pl-4">{children}</div>
    </section>
  )
}

export default function TerminalTheme({ data }: ThemeProps) {
  const { profile } = data
  const { links, experience, projects, education, skills } = visible(data)
  const handle = (profile.name || "you").toLowerCase().split(/\s+/)[0]

  return (
    <div className={`${mono.variable} min-h-screen bg-[#0b0f0c] font-[family-name:var(--font-terminal)] text-sm text-emerald-100/80 antialiased`}>
      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
        <div className="overflow-hidden rounded-lg border border-neutral-800 bg-black/40 shadow-2xl shadow-green-950/40">
          <div className="flex items-center gap-2 border-b border-neutral-800 px-4 py-3">
            <span className="size-3 rounded-full bg-red-500/80" />
            <span className="size-3 rounded-full bg-amber-400/80" />
            <span className="size-3 rounded-full bg-green-500/80" />
            <span className="ml-3 text-xs text-neutral-500">{handle}@land: ~</span>
          </div>

          <div className="space-y-10 p-5 leading-relaxed sm:p-8">
            <Command cmd="whoami">
              <div className="flex items-start gap-5">
                {profile.avatar && (
                  <img src={profile.avatar} alt="" className="size-16 rounded object-cover grayscale contrast-125" />
                )}
                <div>
                  <h1 className="text-2xl font-bold text-green-400 sm:text-3xl">{profile.name || "Your name"}</h1>
                  {profile.headline && <p className="mt-1 text-emerald-100">{profile.headline}</p>}
                  {profile.location && <p className="mt-1 text-neutral-500"># {profile.location}</p>}
                </div>
              </div>
            </Command>

            {profile.bio && (
              <Command cmd="cat about.md">
                <p className="whitespace-pre-line">{profile.bio}</p>
              </Command>
            )}

            {experience.length > 0 && (
              <Command cmd="git log --career">
                <ul className="space-y-5">
                  {experience.map((e, i) => (
                    <li key={i}>
                      <p>
                        <span className="text-amber-300">●</span>{" "}
                        <span className="font-bold text-emerald-50">{e.role}</span>
                        {e.company && <span className="text-green-400"> @ {e.company}</span>}
                      </p>
                      <p className="text-neutral-500">
                        {[formatRange(e.start, e.end), e.location].filter(Boolean).join("  ·  ")}
                      </p>
                      {e.description && <p className="mt-1 whitespace-pre-line">{e.description}</p>}
                    </li>
                  ))}
                </ul>
              </Command>
            )}

            {projects.length > 0 && (
              <Command cmd="ls ./projects">
                <ul className="grid gap-4 sm:grid-cols-2">
                  {projects.map((p, i) => (
                    <li key={i} className="rounded border border-neutral-800 p-4 hover:border-green-700">
                      {p.image && <img src={p.image} alt="" className="mb-3 aspect-video w-full rounded object-cover opacity-90" />}
                      <p className="font-bold text-emerald-50">
                        {p.url ? (
                          <a href={p.url} target="_blank" rel="noreferrer" className="hover:text-green-400">
                            {p.name}/
                          </a>
                        ) : (
                          `${p.name}/`
                        )}
                      </p>
                      {p.description && <p className="mt-1">{p.description}</p>}
                      {p.tags.length > 0 && (
                        <p className="mt-2 text-xs text-green-500">{p.tags.map((t) => `#${t}`).join(" ")}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </Command>
            )}

            {skills.length > 0 && (
              <Command cmd="echo $SKILLS">
                <p className="text-emerald-50">[{skills.map((s) => `"${s}"`).join(", ")}]</p>
              </Command>
            )}

            {education.length > 0 && (
              <Command cmd="cat education.txt">
                <ul className="space-y-2">
                  {education.map((e, i) => (
                    <li key={i}>
                      <span className="text-emerald-50">{e.school}</span>
                      {e.degree && <span> — {e.degree}</span>}
                      {(e.start || e.end) && <span className="text-neutral-500"> ({formatRange(e.start, e.end)})</span>}
                    </li>
                  ))}
                </ul>
              </Command>
            )}

            {(links.length > 0 || profile.email) && (
              <Command cmd="contact --all">
                <ul className="space-y-1">
                  {profile.email && (
                    <li>
                      <span className="text-neutral-500">email: </span>
                      <a href={`mailto:${profile.email}`} className="text-green-400 hover:underline">
                        {profile.email}
                      </a>
                    </li>
                  )}
                  {links.map((l, i) => (
                    <li key={i}>
                      <span className="text-neutral-500">{(l.label || "link").toLowerCase()}: </span>
                      <a href={l.url} target="_blank" rel="noreferrer" className="text-green-400 hover:underline">
                        {prettyUrl(l.url)}
                      </a>
                    </li>
                  ))}
                </ul>
              </Command>
            )}

            <p>
              <span className="text-green-400">~</span>
              <span className="text-neutral-500"> $ </span>
              <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-green-400" />
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
