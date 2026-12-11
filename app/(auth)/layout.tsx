import { Logo, LogoMark } from "@/components/brand/logo"

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
      <aside className="relative hidden overflow-hidden bg-brand-forest lg:flex lg:flex-col lg:justify-end lg:p-12">
        <div aria-hidden className="absolute -top-20 -right-20 size-96 rounded-full bg-brand-sun/25 blur-3xl" />
        <div aria-hidden className="absolute bottom-1/3 -left-24 size-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <LogoMark className="relative mb-8 h-16" />
        <blockquote className="relative max-w-md font-heading text-3xl leading-snug font-medium text-brand-cream">
          A home on the internet for your work. Fill in the details, pick a look, and you&apos;re live.
        </blockquote>
        <p className="relative mt-4 text-brand-cream/60">Free and open source.</p>
      </aside>
    </div>
  )
}
