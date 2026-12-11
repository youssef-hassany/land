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
