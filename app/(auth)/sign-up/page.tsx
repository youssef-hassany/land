import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/session"
import { isGoogleEnabled } from "@/lib/auth"
import { AuthForm } from "../auth-form"

export const metadata: Metadata = { title: "Create account" }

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
