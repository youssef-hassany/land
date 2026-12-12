import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { pageMetadata } from "@/lib/seo"
import { themes } from "@/themes/registry"
import { sampleDataFor } from "@/themes/sample-data"
import { Button } from "@/components/ui/button"

// Every theme is known at build time, so these pages are fully static.
export function generateStaticParams() {
  return themes.map((t) => ({ id: t.meta.id }))
}

export async function generateMetadata(props: PageProps<"/themes/[id]">): Promise<Metadata> {
  const { id } = await props.params
  const theme = themes.find((t) => t.meta.id === id)
  if (!theme) return { title: "Theme not found", robots: { index: false } }
  const brand = theme.meta.kind === "brand"
  return pageMetadata({
    title: `${theme.meta.name}: Free ${brand ? "Landing Page" : "Portfolio"} Theme · Land`,
    description: `${theme.meta.description} Preview the ${theme.meta.name} ${brand ? "landing page" : "portfolio"} theme and use it for your own website, free.`,
    path: `/themes/${id}`,
    ownImage: true,
  })
}

// Read params inside <Suspense> so the route has a static shell (Cache Components).
export default function ThemePreviewPage(props: PageProps<"/themes/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ThemePreview params={props.params} />
    </Suspense>
  )
}

async function ThemePreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const theme = themes.find((t) => t.meta.id === id)
  if (!theme) notFound()
  const { Component, meta } = theme

  return (
    <>
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        <div className="flex items-center gap-2 rounded-lg border-2 border-brand-forest bg-background p-1.5 pl-2 shadow-block">
          <Button variant="ghost" size="sm" render={<Link href="/themes" />} nativeButton={false}>
            <ArrowLeftIcon data-icon="inline-start" /> Themes
          </Button>
          <span className="px-1 text-sm font-medium">{meta.name}</span>
          <Button size="sm" render={<Link href="/sign-up" />} nativeButton={false}>
            Use this theme
          </Button>
        </div>
      </div>
      <Component data={sampleDataFor(meta.kind)} />
    </>
  )
}
