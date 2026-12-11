import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/session"
import { isGoogleEnabled } from "@/lib/auth"
import { pageMetadata } from "@/lib/seo"
import { AuthForm } from "../auth-form"

export const metadata: Metadata = pageMetadata({
  title: "Create Your Free Portfolio Website · Land",
  description: "Sign up for Land and publish your portfolio website in minutes. Free, no code, no credit card.",
  path: "/sign-up",
})

async function RedirectIfSignedIn() {
  if (await getCurrentUser()) redirect("/dashboard")
  return null
}

export default function Page() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Create your account</h1>
        <p className="text-muted-foreground">Start building your site in minutes.</p>
      </div>
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <AuthForm mode="sign-up" googleEnabled={isGoogleEnabled} />
    </div>
  )
}
