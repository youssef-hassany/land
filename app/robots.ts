import type { MetadataRoute } from "next"
import { absoluteUrl } from "@/lib/seo"

// Search engines and AI crawlers are all welcome; only the private app is off limits.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/uploads/"], disallow: ["/dashboard", "/api/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  }
}
