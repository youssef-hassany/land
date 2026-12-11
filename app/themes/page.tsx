import type { Metadata } from "next"
import { SiteFooter, SiteHeader, GITHUB_URL } from "@/components/site-header"
import { ThemeCard } from "@/components/theme-card"
import { themes } from "@/themes/registry"

export const metadata: Metadata = { title: "Themes" }

export default function ThemesPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative border-b-2 border-brand-forest">
          <div aria-hidden className="absolute inset-0 bg-grid" />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <h1 className="font-heading text-5xl font-semibold tracking-tight">Themes</h1>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Every theme works with the same content, so you can switch anytime. Want to make one?{" "}
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                Read the contributing guide
              </a>
              .
            </p>
          </div>
        </section>
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map(({ meta }) => (
            <ThemeCard key={meta.id} meta={meta} showAuthor />
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
