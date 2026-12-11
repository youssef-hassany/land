import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ExternalLinkIcon, PencilIcon, PlusIcon } from "lucide-react"
import { requireUser } from "@/lib/session"
import { listSitesForOwner } from "@/lib/sites"
import { getTheme } from "@/themes/registry"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LogoMark } from "@/components/brand/logo"
import { ThemeThumbnail } from "@/components/theme-thumbnail"

export const metadata: Metadata = { title: "Your sites", robots: { index: false } }

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })

async function Sites() {
  const user = await requireUser()
  const sites = await listSitesForOwner(user.id)

  if (sites.length === 0) {
    return (
      <div className="relative flex flex-col items-center overflow-hidden rounded-lg border-2 border-dashed border-brand-forest/40 bg-card px-6 py-20 text-center">
        <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />
        <LogoMark className="relative h-12" />
        <h2 className="relative mt-6 font-heading text-xl font-semibold">Create your first site</h2>
        <p className="relative mt-2 max-w-sm text-muted-foreground">
          Add your details, pick a theme and publish it at your own address.
        </p>
        <Button render={<Link href="/dashboard/new" />} nativeButton={false} className="relative mt-6">
          <PlusIcon data-icon="inline-start" /> Create website
        </Button>
      </div>
    )
  }

  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {sites.map((site) => (
        <article key={site.id} className="group relative overflow-hidden block-card block-hover">
          <ThemeThumbnail themeId={site.theme} data={site.data} />
          <div className="space-y-3 border-t-2 border-brand-forest p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate font-medium">
                  {/* Stretched link: the thumbnail contains links, and links can't be nested. */}
                  <Link href={`/dashboard/sites/${site.id}`} className="after:absolute after:inset-0">
                    {site.name}
                  </Link>
                </h2>
                <p className="truncate text-sm text-muted-foreground">/site/{site.slug}</p>
              </div>
              <Badge variant={site.published ? "default" : "secondary"}>{site.published ? "Live" : "Draft"}</Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                {getTheme(site.theme).meta.name} · Updated {dateFormat.format(new Date(site.updatedAt))}
              </p>
              <div className="relative z-10 flex gap-1">
                {site.published && (
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    render={<a href={`/site/${site.slug}`} target="_blank" rel="noreferrer" />}
                    nativeButton={false}
                    aria-label="Open live site"
                  >
                    <ExternalLinkIcon />
                  </Button>
                )}
                <Button size="sm" variant="outline" render={<Link href={`/dashboard/sites/${site.id}`} />} nativeButton={false}>
                  <PencilIcon data-icon="inline-start" /> Edit
                </Button>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

function SitesSkeleton() {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-72 animate-pulse rounded-lg border-2 border-brand-forest/20 bg-muted" />
      ))}
    </div>
  )
}

export default function DashboardPage() {
  return (
    <main className="flex-1">
      <section className="relative border-b-2 border-brand-forest">
        <div aria-hidden className="absolute inset-0 bg-grid" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-10 sm:px-6">
          <div>
            <h1 className="font-heading text-4xl font-semibold tracking-tight">Your sites</h1>
            <p className="mt-1 text-muted-foreground">Create, edit and publish your personal websites.</p>
          </div>
          <Button render={<Link href="/dashboard/new" />} nativeButton={false} className="h-10 px-4">
            <PlusIcon data-icon="inline-start" /> Create website
          </Button>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Suspense fallback={<SitesSkeleton />}>
          <Sites />
        </Suspense>
      </div>
    </main>
  )
}
