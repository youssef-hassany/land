import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getPublishedSite } from "@/lib/sites"
import { absoluteUrl, jsonLd } from "@/lib/seo"
import { getTheme, themeKind } from "@/themes/registry"
import { visible } from "@/themes/utils"

export async function generateMetadata(props: PageProps<"/site/[slug]">): Promise<Metadata> {
  const { slug } = await props.params
  const site = await getPublishedSite(slug)
  if (!site) return { title: "Site not found", robots: { index: false } }

  const { profile } = site.data
  const name = profile.name || site.name
  const title = profile.headline ? `${name} – ${profile.headline}` : name
  const brand = themeKind(site.theme) === "brand"
  const description =
    summarize(profile.bio) ||
    (brand ? `${name}: what we offer and how to reach us.` : `${name}'s portfolio: experience, projects and contact links.`)
  const url = `/site/${slug}`

  // This is the owner's page, not Land's, so Land's own keywords and credits don't belong here.
  return {
    title: { absolute: title },
    description,
    applicationName: null,
    keywords: null,
    category: null,
    creator: null,
    authors: [{ name }],
    alternates: { canonical: url },
    openGraph: { type: brand ? "website" : "profile", siteName: name, locale: "en_US", title, description, url },
    twitter: { card: "summary_large_image", title, description },
  }
}

/** One line of at most 160 characters, cut at a word. */
function summarize(text: string) {
  const line = text.replace(/\s+/g, " ").trim()
  if (line.length <= 160) return line
  return `${line.slice(0, 159).replace(/\s+\S*$/, "")}…`
}

/** Describes the person, or the company when the site uses a brand theme. */
function siteJsonLd(slug: string, site: NonNullable<Awaited<ReturnType<typeof getPublishedSite>>>) {
  if (themeKind(site.theme) !== "brand") return personJsonLd(slug, site)
  const { profile } = site.data
  const { links } = visible(site.data)
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: profile.name || site.name,
    url: absoluteUrl(`/site/${slug}`),
    slogan: profile.headline || undefined,
    description: profile.bio || undefined,
    logo: profile.avatar ? absoluteUrl(profile.avatar) : undefined,
    location: profile.location ? { "@type": "Place", name: profile.location } : undefined,
    sameAs: links.length ? links.map((l) => l.url) : undefined,
  }
}

function personJsonLd(slug: string, site: NonNullable<Awaited<ReturnType<typeof getPublishedSite>>>) {
  const { profile } = site.data
  const { links, skills, education } = visible(site.data)
  const job = site.data.experience.find((e) => e.company && !e.end)
  const schools = education.filter((e) => e.school)
  // undefined values are dropped by JSON.stringify.
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(`/site/${slug}`),
    mainEntity: {
      "@type": "Person",
      name: profile.name || site.name,
      jobTitle: profile.headline || undefined,
      description: profile.bio || undefined,
      image: profile.avatar ? absoluteUrl(profile.avatar) : undefined,
      homeLocation: profile.location ? { "@type": "Place", name: profile.location } : undefined,
      sameAs: links.length ? links.map((l) => l.url) : undefined,
      knowsAbout: skills.length ? skills : undefined,
      worksFor: job ? { "@type": "Organization", name: job.company } : undefined,
      alumniOf: schools.length ? schools.map((e) => ({ "@type": "EducationalOrganization", name: e.school })) : undefined,
    },
  }
}

async function PublishedSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const site = await getPublishedSite(slug)
  if (!site) notFound()
  const { Component } = getTheme(site.theme)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(siteJsonLd(slug, site))} />
      <Component data={site.data} />
    </>
  )
}

export default function SitePage(props: PageProps<"/site/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <PublishedSite params={props.params} />
    </Suspense>
  )
}
