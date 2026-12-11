import Link from "next/link"
import { LogoMark } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"

export default function SiteNotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center px-6 text-center">
      <div aria-hidden className="absolute inset-0 bg-grid" />
      <div className="relative block-card px-8 py-12 sm:px-14">
        <LogoMark className="mx-auto h-12" />
        <h1 className="mt-6 font-heading text-2xl font-semibold">This site doesn&apos;t exist (yet)</h1>
        <p className="mt-2 text-muted-foreground">It may be unpublished, or the address is wrong.</p>
        <Button render={<Link href="/" />} nativeButton={false} className="mt-6">
          Make your own with Land
        </Button>
      </div>
    </main>
  )
}
