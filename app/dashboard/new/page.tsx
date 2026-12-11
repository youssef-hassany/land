import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"
import { APP_HOST } from "@/lib/app-url"
import { NewSiteForm } from "./new-site-form"

export const metadata: Metadata = { title: "New site" }

export default function NewSitePage() {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-4 py-10 sm:px-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> Your sites
      </Link>
      <div className="mt-6 rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Create a website</h1>
        <p className="mt-1 mb-8 text-muted-foreground">Name it and choose its address. You&apos;ll add your details next.</p>
        <NewSiteForm origin={APP_HOST} />
      </div>
    </main>
  )
}
