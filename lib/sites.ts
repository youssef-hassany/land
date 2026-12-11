import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { isValidObjectId } from "mongoose"
import { connectDb } from "@/lib/db"
import { Site } from "@/lib/models/site"
import { normalizePortfolio, type PortfolioData } from "@/lib/schema"

export type SiteSummary = {
  id: string
  name: string
  slug: string
  theme: string
  published: boolean
  updatedAt: string
}

export type SiteDetail = SiteSummary & { data: PortfolioData }

export const siteTag = (slug: string) => `site:${slug}`

/** Tag for the list of published sites (the sitemap). */
export const PUBLISHED_LIST_TAG = "published-sites"

type LeanSite = {
  _id: { toString(): string }
  name: string
  slug: string
  theme: string
  published?: boolean
  updatedAt?: Date
  data?: unknown
}

function toSummary(s: LeanSite): SiteSummary {
  return {
    id: s._id.toString(),
    name: s.name,
    slug: s.slug,
    theme: s.theme,
    published: !!s.published,
    updatedAt: (s.updatedAt ?? new Date(0)).toISOString(),
  }
}

/** Sites owned by a user, newest first. Callers must pass the signed-in user's id. */
export async function listSitesForOwner(ownerId: string): Promise<SiteDetail[]> {
  await connectDb()
  const sites = await Site.find({ ownerId }).sort({ updatedAt: -1 }).lean<LeanSite[]>()
  return sites.map((s) => ({ ...toSummary(s), data: normalizePortfolio(s.data) }))
}

/** One site, only if it belongs to ownerId. */
export async function getSiteForOwner(id: string, ownerId: string): Promise<SiteDetail | null> {
  if (!isValidObjectId(id)) return null
  await connectDb()
  const site = await Site.findOne({ _id: id, ownerId }).lean<LeanSite>()
  if (!site) return null
  return { ...toSummary(site), data: normalizePortfolio(site.data) }
}

/**
 * A published site for the public /site/[slug] page. Cached until the owner
 * saves, publishes or deletes it (see siteTag + updateTag in lib/actions/sites.ts).
 */
export async function getPublishedSite(slug: string) {
  "use cache"
  cacheTag(siteTag(slug))
  cacheLife("max")

  await connectDb()
  const site = await Site.findOne({ slug, published: true }).lean<LeanSite>()
  if (!site) return null
  return { name: site.name, theme: site.theme, data: normalizePortfolio(site.data) }
}

/** Addresses of every published site with a name filled in, newest first, for the sitemap. */
export async function listPublishedSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache"
  cacheTag(PUBLISHED_LIST_TAG)
  cacheLife("hours")

  await connectDb()
  const sites = await Site.find({ published: true, "data.profile.name": { $nin: ["", null] } })
    .select("slug updatedAt")
    .sort({ updatedAt: -1 })
    .limit(45_000) // A sitemap can hold 50,000 URLs.
    .lean<{ slug: string; updatedAt?: Date }[]>()
  return sites.map((s) => ({ slug: s.slug, updatedAt: (s.updatedAt ?? new Date(0)).toISOString() }))
}
