import type { PortfolioData } from "@/lib/schema"

/** Small helpers themes can share. Pure functions only. */

/** "2021" + "2023" -> "2021 – 2023", "2021" + "" -> "2021 – Present", "" + "" -> "" */
export function formatRange(start: string, end: string) {
  if (!start && !end) return ""
  if (!end) return `${start} – Present`
  if (!start) return end
  return `${start} – ${end}`
}

/** Drops list items the user added but left blank. */
export function visible(data: PortfolioData) {
  return {
    links: data.links.filter((l) => l.url),
    experience: data.experience.filter((e) => e.role || e.company),
    projects: data.projects.filter((p) => p.name),
    education: data.education.filter((e) => e.school || e.degree),
    skills: data.skills.filter(Boolean),
  }
}

/** "Ada Lovelace" -> "AL" */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("")
}

/** "https://github.com/ada/" -> "github.com/ada" */
export function prettyUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")
}

/**
 * Repeatable "random" numbers from 0 to 1. The same seed always gives the same
 * sequence, so generated artwork is identical on the server and in the browser.
 */
export function seeded(seed: string | number) {
  let state = 2166136261
  for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Rounds SVG coordinates: shorter markup, and no server/browser differences in the last digits. */
export function round(value: number) {
  return Math.round(value * 10) / 10
}
