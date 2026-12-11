"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Loader2Icon } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field"

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

export function AuthForm({ mode, googleEnabled }: { mode: "sign-in" | "sign-up"; googleEnabled: boolean }) {
  const router = useRouter()
  const [pending, setPending] = useState<"email" | "google" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const isSignUp = mode === "sign-up"

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get("email"))
    const password = String(form.get("password"))
    setError(null)
    setPending("email")

    const { error } = isSignUp
      ? await authClient.signUp.email({ name: String(form.get("name")), email, password })
      : await authClient.signIn.email({ email, password })

    if (error) {
      setError(error.message ?? "Something went wrong. Please try again.")
      setPending(null)
      return
    }
    router.push("/dashboard")
    router.refresh()
  }

  async function onGoogle() {
    setError(null)
    setPending("google")
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })
    if (error) {
      setError(error.message ?? "Google sign-in failed.")
      setPending(null)
    }
  }

  return (
    <div className="space-y-6">
      {googleEnabled && (
        <>
          <Button type="button" variant="outline" className="h-10 w-full" onClick={onGoogle} disabled={!!pending}>
            {pending === "google" ? <Loader2Icon className="animate-spin" /> : <GoogleIcon />}
            Continue with Google
          </Button>
          <div>
            <FieldSeparator>or with email</FieldSeparator>
          </div>
        </>
      )}

      <form onSubmit={onSubmit}>
        <FieldGroup>
          {isSignUp && (
            <Field>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input id="name" name="name" autoComplete="name" required maxLength={80} className="h-10" />
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" name="email" type="email" autoComplete="email" required className="h-10" />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              required
              minLength={8}
              className="h-10"
            />
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <Button type="submit" className="h-10 w-full" disabled={!!pending}>
            {pending === "email" && <Loader2Icon className="animate-spin" />}
            {isSignUp ? "Create account" : "Sign in"}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {isSignUp ? "Already have an account? " : "New to Land? "}
        <Link href={isSignUp ? "/sign-in" : "/sign-up"} className="font-medium text-primary hover:underline">
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  )
}
