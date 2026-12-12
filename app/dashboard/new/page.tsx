import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"
import { APP_HOST } from "@/lib/app-url"
import { NewSiteForm } from "./new-site-form"

export const metadata: Metadata = { title: "New site", robots: { index: false } }

export default function NewSitePage() {
  return (
    <main className="relative flex-1">
      <div aria-hidden className="absolute inset-0 bg-grid" />
      <div className="relative mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
        <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-4" /> Your sites
        </Link>
        <div className="mt-6 block-card p-6 sm:p-8">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">Create a website</h1>
          <p className="mt-1 mb-8 text-muted-foreground">
            Choose what it&apos;s for, name it and pick an address. You&apos;ll add your details next.
          </p>
          <NewSiteForm origin={APP_HOST} />
        </div>
      </div>
    </main>
  )
}
