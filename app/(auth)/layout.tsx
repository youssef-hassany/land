import { Logo, LogoMark } from "@/components/brand/logo"
import { Blocks, type Block } from "@/components/blocks"

const asideBlocks: Block[] = [
  { col: 3, row: 1, className: "bg-brand-sun" },
  { col: 4, row: 1, className: "bg-emerald-400/60" },
  { col: 4, row: 2, className: "bg-emerald-300/25" },
  { col: 5, row: 0, className: "bg-emerald-300/15" },
  { col: -6, row: 15, className: "bg-emerald-400/50" },
  { col: -5, row: 16, className: "bg-emerald-300/20" },
  { col: -6, row: 16, className: "bg-primary" },
]

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
      {/* Sticky and exactly one screen tall, so its content is always visible. */}
      <aside className="sticky top-0 hidden h-screen overflow-hidden border-l-2 border-brand-forest bg-brand-forest [--grid-line:rgb(255_255_255/0.06)] lg:block">
        <div aria-hidden className="absolute inset-0 bg-grid" />
        <Blocks blocks={asideBlocks} />
        <div className="relative flex h-full flex-col justify-center p-12 xl:p-16">
          <LogoMark className="mb-8 h-16 self-start" />
          <blockquote className="max-w-md font-heading text-3xl leading-snug font-medium text-brand-cream">
            Make your land.
            <br />
            <span className="text-emerald-300">Land on the internet.</span>
          </blockquote>
          <p className="mt-4 max-w-sm text-brand-cream/65">
            Fill in your details, pick a look, and your site is live in minutes.
          </p>
        </div>
      </aside>
    </div>
  )
}
