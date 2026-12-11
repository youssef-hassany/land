import { z } from "zod"

/**
 * The shape of a portfolio. This is the single contract between the editor,
 * the database and every theme. Every section is optional: themes should skip
 * whatever is empty.
 */

const text = (max: number) => z.string().trim().max(max)
const url = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Must start with http:// or https://")

/** Images uploaded to Land are served from here (see app/api/uploads). */
export const UPLOAD_URL_PREFIX = "/api/uploads/"
const UPLOAD_URL_RE = /^\/api\/uploads\/([a-f0-9]{24})$/

/** "/api/uploads/<id>" -> "<id>", anything else -> null */
export function uploadIdFromUrl(value: string) {
  return UPLOAD_URL_RE.exec(value)?.[1] ?? null
}

/** An image: an http(s) URL, or an image uploaded to Land. */
const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || /^https?:\/\/\S+$/i.test(v) || UPLOAD_URL_RE.test(v),
    "Must be an uploaded image or a link starting with http:// or https://",
  )

export const linkSchema = z.object({
  label: text(40),
  url,
})

export const experienceSchema = z.object({
  role: text(80),
  company: text(80),
  location: text(80),
  start: text(30),
  end: text(30),
  description: text(1000),
})

export const projectSchema = z.object({
  name: text(80),
  description: text(600),
  url,
  image: imageUrl,
  tags: z.array(text(30)).max(12),
})

export const educationSchema = z.object({
  school: text(100),
  degree: text(100),
  start: text(30),
  end: text(30),
})

export const portfolioSchema = z.object({
  profile: z.object({
    name: text(80),
    headline: text(120),
    bio: text(2000),
    avatar: imageUrl,
    location: text(80),
    email: z.union([z.literal(""), z.email().max(120)]),
  }),
  links: z.array(linkSchema).max(10),
  experience: z.array(experienceSchema).max(20),
  projects: z.array(projectSchema).max(20),
  education: z.array(educationSchema).max(10),
  skills: z.array(text(40)).max(40),
})

export type PortfolioData = z.infer<typeof portfolioSchema>
export type PortfolioLink = z.infer<typeof linkSchema>
export type PortfolioExperience = z.infer<typeof experienceSchema>
export type PortfolioProject = z.infer<typeof projectSchema>
export type PortfolioEducation = z.infer<typeof educationSchema>

export const emptyPortfolio: PortfolioData = {
  profile: { name: "", headline: "", bio: "", avatar: "", location: "", email: "" },
  links: [],
  experience: [],
  projects: [],
  education: [],
  skills: [],
}

export const emptyLink: PortfolioLink = { label: "", url: "" }
export const emptyExperience: PortfolioExperience = {
  role: "",
  company: "",
  location: "",
  start: "",
  end: "",
  description: "",
}
export const emptyProject: PortfolioProject = {
  name: "",
  description: "",
  url: "",
  image: "",
  tags: [],
}
export const emptyEducation: PortfolioEducation = { school: "", degree: "", start: "", end: "" }

/** Fills in any missing fields so older or partial documents are always complete. */
export function normalizePortfolio(input: unknown): PortfolioData {
  const d = (input ?? {}) as Partial<PortfolioData>
  return {
    profile: { ...emptyPortfolio.profile, ...(d.profile ?? {}) },
    links: (d.links ?? []).map((l) => ({ ...emptyLink, ...l })),
    experience: (d.experience ?? []).map((e) => ({ ...emptyExperience, ...e })),
    projects: (d.projects ?? []).map((p) => ({ ...emptyProject, ...p, tags: p.tags ?? [] })),
    education: (d.education ?? []).map((e) => ({ ...emptyEducation, ...e })),
    skills: d.skills ?? [],
  }
}

/** Site address: /site/<slug> */
export const RESERVED_SLUGS = ["new", "edit", "admin", "api", "dashboard", "settings", "land"]

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "At least 3 characters")
  .max(40, "At most 40 characters")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single dashes")
  .refine((s) => !RESERVED_SLUGS.includes(s), "That address is reserved")

export const siteNameSchema = z.string().trim().min(1, "Give your site a name").max(60)

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
}
