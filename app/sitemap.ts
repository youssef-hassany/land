import type { MetadataRoute } from "next"
import { connection } from "next/server"
import { absoluteUrl } from "@/lib/seo"
import { listPublishedSlugs } from "@/lib/sites"
import { themes } from "@/themes/registry"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection() // Don't query the database during the build.
  const sites = await listPublishedSlugs()
  return [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/themes") },
    ...themes.map((t) => ({ url: absoluteUrl(`/themes/${t.meta.id}`) })),
    { url: absoluteUrl("/sign-up") },
    ...sites.map((s) => ({ url: absoluteUrl(`/site/${s.slug}`), lastModified: s.updatedAt })),
  ]
}
