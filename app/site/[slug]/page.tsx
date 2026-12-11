import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getPublishedSite } from "@/lib/sites"
import { getTheme } from "@/themes/registry"

export async function generateMetadata(props: PageProps<"/site/[slug]">): Promise<Metadata> {
  const { slug } = await props.params
  const site = await getPublishedSite(slug)
  if (!site) return { title: "Site not found" }
  const { name, headline, bio } = site.data.profile
  return {
    title: { absolute: name || site.name },
    description: headline || bio.slice(0, 160) || undefined,
  }
}

async function PublishedSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const site = await getPublishedSite(slug)
  if (!site) notFound()
  const { Component } = getTheme(site.theme)
  return <Component data={site.data} />
}

export default function SitePage(props: PageProps<"/site/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <PublishedSite params={props.params} />
    </Suspense>
  )
}
