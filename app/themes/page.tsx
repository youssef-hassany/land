import type { Metadata } from "next"
import Link from "next/link"
import { SiteFooter, SiteHeader, GITHUB_URL } from "@/components/site-header"
import { ThemeThumbnail } from "@/components/theme-thumbnail"
import { themes } from "@/themes/registry"

export const metadata: Metadata = { title: "Themes" }

export default function ThemesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
        <h1 className="font-heading text-4xl font-semibold tracking-tight">Themes</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Every theme works with the same content, so you can switch anytime. Want to make one?{" "}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
            Read the contributing guide
          </a>
          .
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map(({ meta }) => (
            <div
              key={meta.id}
              className="group relative overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-900/5"
            >
              <ThemeThumbnail themeId={meta.id} />
              <div className="border-t px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  {/* Stretched link: the thumbnail contains links, and links can't be nested. */}
                  <Link href={`/themes/${meta.id}`} className="font-medium group-hover:text-primary after:absolute after:inset-0">
                    {meta.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">by {meta.author}</p>
                </div>
                <p className="text-sm text-muted-foreground">{meta.description}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
