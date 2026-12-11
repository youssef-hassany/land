import type { Metadata } from "next"
import { APP_URL } from "@/lib/app-url"
import { GITHUB_URL } from "@/lib/links"

/** One place for Land's search and social copy. */
export const SITE = {
  name: "Land",
  url: APP_URL,
  github: GITHUB_URL,
  title: "Land: Free Portfolio Website Builder",
  tagline: "Make your land. Land on the internet.",
  description:
    "Free, open-source portfolio website builder. Import your resume or fill in a form, pick a theme, and publish your portfolio in minutes. No code needed.",
  keywords: [
    "portfolio builder",
    "portfolio website builder",
    "free portfolio website",
    "online portfolio maker",
    "personal website builder",
    "developer portfolio",
    "designer portfolio",
    "resume to website",
    "CV website",
    "portfolio templates",
    "open source portfolio builder",
    "link in bio",
  ],
}

/** Absolute URL for a path on this Land instance. */
export function absoluteUrl(path = "/") {
  return new URL(path, SITE.url).toString()
}

/** Renders a JSON-LD object safely inside a <script> tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") }
}

/**
 * Metadata for one of Land's own pages: title, description, canonical and
 * social tags. A page's `openGraph` replaces the root layout's (it isn't
 * merged), so everything social previews need is repeated here.
 */
export function pageMetadata({
  title,
  description,
  path,
  ownImage = false,
}: {
  /** Full title, used as is. */
  title: string
  description: string
  path: string
  /** True when the route has its own opengraph-image file. */
  ownImage?: boolean
}): Metadata {
  const images = ownImage ? undefined : [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE.title }]
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE.name, locale: "en_US", title, description, url: path, ...(images && { images }) },
    twitter: { card: "summary_large_image", title, description, ...(images && { images }) },
  }
}
