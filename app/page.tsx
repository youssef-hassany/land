import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon, LayoutTemplateIcon, PencilLineIcon, RocketIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SiteFooter, SiteHeader, GITHUB_URL } from "@/components/site-header"
import { ThemeCard } from "@/components/theme-card"
import { Blocks, type Block } from "@/components/blocks"
import { APP_HOST } from "@/lib/app-url"
import { SITE, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo"
import { themes } from "@/themes/registry"

export const metadata: Metadata = pageMetadata({ title: SITE.title, description: SITE.description, path: "/" })

const steps = [
  {
    icon: PencilLineIcon,
    title: "Fill in your details",
    body: "Your bio, experience, projects and links. Or import your resume and let Land fill the form.",
  },
  {
    icon: LayoutTemplateIcon,
    title: "Pick a theme",
    body: "See your site update live as you type, and switch themes anytime.",
  },
  {
    icon: RocketIcon,
    title: "Publish",
    body: `Your site goes live at ${APP_HOST}/site/your-name. Share the link.`,
  },
]

const faqs = [
  {
    q: "What is Land?",
    a: "Land is a free, open-source portfolio website builder. You fill in a form with your bio, experience, projects, education and skills, pick a theme, and Land publishes it as a website you can share.",
  },
  {
    q: "Is Land free?",
    a: "Yes. Creating and publishing a portfolio costs nothing, and the code is open source, so you can also run Land on your own server.",
  },
  {
    q: "Can I turn my resume into a website?",
    a: "Yes. Import a PDF, Word (.docx) or text resume and Land fills in the form for you. You review what it found before anything changes, and the file isn't stored.",
  },
  {
    q: "Do I need to know how to code?",
    a: "No. You type into a form and see your site update next to it. If you do code, you can build your own theme as a React component.",
  },
  {
    q: "Who is Land for?",
    a: "Anyone who needs a personal website: developers, designers, writers, students and job seekers who want one link that shows their work. Small brands can use it too, with a landing page theme made for products and services.",
  },
  {
    q: "Can I change my theme later?",
    a: "Yes. Every theme uses the same content, so you can switch whenever you like without retyping anything.",
  },
]

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: SITE.name,
      url: absoluteUrl("/"),
      logo: absoluteUrl("/land-symbol-color.png"),
      sameAs: [SITE.github],
    },
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      name: SITE.name,
      alternateName: "Land portfolio builder",
      url: absoluteUrl("/"),
      description: SITE.description,
      publisher: { "@id": absoluteUrl("/#organization") },
    },
    {
      "@type": "WebApplication",
      name: SITE.name,
      url: absoluteUrl("/"),
      description: SITE.description,
      applicationCategory: "DesignApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Resume import (PDF, Word)", "Live preview", "Switchable portfolio themes", "Image uploads", "Custom address"],
      publisher: { "@id": absoluteUrl("/#organization") },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
}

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
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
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
              Land is a free portfolio website builder. Fill in a form or import your resume, pick a theme, publish. No
              code, no design skills needed.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                render={<Link href="/sign-up" />}
                nativeButton={false}
                className="h-12 px-6 text-base"
              >
                Create your site <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/themes" />}
                nativeButton={false}
                className="h-12 px-6 text-base"
              >
                Browse themes
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <h2 className="mb-8 font-heading text-3xl font-semibold tracking-tight">Themes for portfolios and brands</h2>
          <div className="grid gap-8 md:grid-cols-2">
            {themes.map(({ meta }) => (
              <ThemeCard key={meta.id} meta={meta} />
            ))}
          </div>
        </section>

        <section className="border-y-2 border-brand-forest bg-secondary">
          <h2 className="mx-auto max-w-6xl px-6 pt-14 font-heading text-3xl font-semibold tracking-tight">
            How to make a portfolio website
          </h2>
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
                <h3 className="font-heading text-xl font-semibold">{s.title}</h3>
                <p className="text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pt-24">
          <h2 className="font-heading text-3xl font-semibold tracking-tight">Questions and answers</h2>
          <dl className="mt-8 grid gap-6 md:grid-cols-2">
            {faqs.map((f) => (
              <div key={f.q} className="block-card p-6">
                <dt className="font-heading text-lg font-semibold">{f.q}</dt>
                <dd className="mt-2 text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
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
