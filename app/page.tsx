import Link from "next/link"
import { ArrowRightIcon, LayoutTemplateIcon, PencilLineIcon, RocketIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SiteFooter, SiteHeader, GITHUB_URL } from "@/components/site-header"
import { ThemeThumbnail } from "@/components/theme-thumbnail"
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

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[36rem] max-w-4xl rounded-full bg-gradient-to-b from-emerald-200/60 via-teal-100/40 to-transparent blur-3xl"
          />
          <div className="mx-auto max-w-6xl px-6 pt-20 pb-16 text-center sm:pt-28">
            <p className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm text-emerald-800">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Free and open source
            </p>
            <h1 className="mx-auto max-w-3xl font-heading text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
              Your portfolio, <span className="text-primary">live in minutes.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-pretty text-muted-foreground">
              Land turns your experience, projects and links into a beautiful personal website. Fill in a form, pick a
              theme, publish. No code, no design skills needed.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" render={<Link href="/sign-up" />} nativeButton={false} className="h-11 px-6 text-base">
                Create your site <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/themes" />}
                nativeButton={false}
                className="h-11 px-6 text-base"
              >
                Browse themes
              </Button>
            </div>
          </div>

          <div className="mx-auto grid max-w-6xl gap-6 px-6 pb-24 md:grid-cols-3">
            {themes.map(({ meta }) => (
              <div
                key={meta.id}
                className="group relative overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-900/5"
              >
                <ThemeThumbnail themeId={meta.id} />
                <div className="border-t px-4 py-3">
                  {/* Stretched link: the thumbnail contains links, and links can't be nested. */}
                  <Link href={`/themes/${meta.id}`} className="font-medium group-hover:text-primary after:absolute after:inset-0">
                    {meta.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">{meta.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y bg-secondary/50">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
                    <s.icon className="size-5" />
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">Step {i + 1}</span>
                </div>
                <h2 className="font-heading text-xl font-semibold">{s.title}</h2>
                <p className="text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="relative overflow-hidden rounded-3xl bg-brand-forest px-8 py-14 text-center text-brand-cream sm:px-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 left-1/2 size-64 -translate-x-1/2 rounded-full bg-brand-sun/30 blur-3xl"
            />
            <h2 className="relative font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Designers and developers: build a theme
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-brand-cream/75">
              Every Land theme is a single React component that receives the user&apos;s data. Add yours and everyone
              on Land can use it.
            </p>
            <div className="relative mt-8 flex justify-center gap-3">
              <Button
                size="lg"
                render={<a href={GITHUB_URL} target="_blank" rel="noreferrer" />}
                nativeButton={false}
                className="h-11 bg-brand-cream px-6 text-base text-brand-forest hover:bg-brand-cream/90"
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
