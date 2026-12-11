import Link from "next/link"
import { ArrowRightIcon, LayoutTemplateIcon, PencilLineIcon, RocketIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SiteFooter, SiteHeader, GITHUB_URL } from "@/components/site-header"
import { ThemeThumbnail } from "@/components/theme-thumbnail"
import { Blocks, type Block } from "@/components/blocks"
import { themes } from "@/themes/registry"

const steps = [
  {
    icon: PencilLineIcon,
    title: "Fill in your details",
    body: "Your bio, experience, projects and links. Nothing more.",
  },
  {
    icon: LayoutTemplateIcon,
    title: "Pick a theme",
    body: "See your site update live as you type, and switch themes anytime.",
  },
  {
    icon: RocketIcon,
    title: "Publish",
    body: "Your site goes live at land/site/your-name. Share the link.",
  },
]

// Squares that sit in the hero's grid cells, left and right of the headline.
const heroBlocks: Block[] = [
  { col: -11, row: 1, className: "bg-emerald-200" },
  { col: -10, row: 2, className: "bg-primary" },
  { col: -11, row: 3, className: "bg-emerald-100" },
  { col: -12, row: 5, size: 2, className: "bg-brand-forest" },
  { col: -10, row: 6, className: "bg-brand-sun" },
  { col: -9, row: 4, className: "bg-emerald-100" },
  { col: 9, row: 1, className: "bg-emerald-100" },
  { col: 10, row: 1, size: 2, className: "bg-primary" },
  { col: 9, row: 4, className: "bg-emerald-200" },
  { col: 11, row: 5, className: "bg-brand-forest" },
  { col: 10, row: 6, className: "bg-emerald-200" },
  { col: 8, row: 6, className: "bg-emerald-100" },
]

const ctaBlocks: Block[] = [
  { col: 8, row: 0, className: "bg-brand-sun" },
  { col: 9, row: 0, className: "bg-emerald-400/70" },
  { col: 9, row: 1, className: "bg-emerald-300/40" },
  { col: -10, row: 4, className: "bg-emerald-400/40" },
  { col: -11, row: 4, className: "bg-emerald-300/20" },
  { col: -11, row: 3, className: "bg-emerald-400/70" },
]

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative">
          {/* Grid fades out at the bottom; only the background is masked, not the content. */}
          <div aria-hidden className="absolute inset-0 bg-grid [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />
          <Blocks blocks={heroBlocks} className="hidden lg:block" />
          <div className="relative mx-auto max-w-6xl px-6 pt-24 pb-20 text-center sm:pt-32">
            <h1 className="mx-auto max-w-3xl font-heading text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-7xl">
              Make your land.
              <br />
              <span className="text-primary">Land on the internet.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-pretty text-muted-foreground">
              Turn your experience, projects and links into a personal website. Fill in a form, pick a theme, publish.
              No code, no design skills needed.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                render={<Link href="/sign-up" />}
                nativeButton={false}
                className="h-12 rounded-md border-2 border-brand-forest px-6 text-base shadow-block transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-primary"
              >
                Create your site <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/themes" />}
                nativeButton={false}
                className="h-12 rounded-md border-2 border-brand-forest bg-background px-6 text-base shadow-block transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                Browse themes
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-8 px-6 pb-24 md:grid-cols-3">
          {themes.map(({ meta }) => (
            <div
              key={meta.id}
              className="group relative overflow-hidden rounded-lg border-2 border-brand-forest bg-card shadow-block transition-transform hover:-translate-x-1 hover:-translate-y-1 hover:shadow-block-lg"
            >
              <ThemeThumbnail themeId={meta.id} />
              <div className="flex items-center justify-between gap-3 border-t-2 border-brand-forest px-4 py-3">
                <div>
                  {/* Stretched link: the thumbnail contains links, and links can't be nested. */}
                  <Link href={`/themes/${meta.id}`} className="font-medium after:absolute after:inset-0">
                    {meta.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">{meta.description}</p>
                </div>
                <span className="flex shrink-0">
                  {meta.swatch.map((c) => (
                    <span key={c} className="size-4 border border-brand-forest/20" style={{ background: c }} />
                  ))}
                </span>
              </div>
            </div>
          ))}
        </section>

        <section className="border-y-2 border-brand-forest bg-secondary">
          <div className="mx-auto grid max-w-6xl md:grid-cols-3">
            {steps.map((s, i) => (
              <div
                key={s.title}
                className="space-y-3 border-brand-forest/15 px-6 py-14 not-last:border-b md:not-last:border-r md:not-last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-md border-2 border-brand-forest bg-primary text-primary-foreground">
                    <s.icon className="size-5" />
                  </span>
                  <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
                </div>
                <h2 className="font-heading text-xl font-semibold">{s.title}</h2>
                <p className="text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="relative overflow-hidden rounded-lg border-2 border-brand-forest bg-brand-forest px-8 py-16 text-center text-brand-cream shadow-block-lg [--grid-line:rgb(255_255_255/0.06)] sm:px-16">
            <div aria-hidden className="absolute inset-0 bg-grid" />
            <Blocks blocks={ctaBlocks} className="hidden md:block" />
            <h2 className="relative font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Designers and developers: build a theme
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-brand-cream/75">
              Every Land theme is a single React component that receives the user&apos;s data. Add yours and everyone
              on Land can use it.
            </p>
            <div className="relative mt-8 flex justify-center">
              <Button
                size="lg"
                render={<a href={GITHUB_URL} target="_blank" rel="noreferrer" />}
                nativeButton={false}
                className="h-12 rounded-md bg-brand-cream px-6 text-base text-brand-forest shadow-[5px_5px_0_0_var(--brand-sun)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-cream"
              >
                Contribute on GitHub
              </Button>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
