import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"

export const GITHUB_URL = "https://github.com/youssef-hassany/land"

/** Header for public Land pages (landing, themes gallery). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-brand-forest bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" render={<Link href="/themes" />} nativeButton={false} className="hidden sm:inline-flex">
            Themes
          </Button>
          <Button
            variant="ghost"
            render={<a href={GITHUB_URL} target="_blank" rel="noreferrer" />}
            nativeButton={false}
            className="hidden sm:inline-flex"
          >
            GitHub
          </Button>
          <Button variant="ghost" render={<Link href="/sign-in" />} nativeButton={false}>
            Sign in
          </Button>
          <Button render={<Link href="/sign-up" />} nativeButton={false}>
            Get started
          </Button>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-brand-forest bg-secondary">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
        <p>Land is free and open source.</p>
        <div className="flex gap-6">
          <Link href="/themes" className="hover:text-foreground">Themes</Link>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-foreground">GitHub</a>
        </div>
      </div>
    </footer>
  )
}
