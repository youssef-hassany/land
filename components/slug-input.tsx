"use client"

import { CheckIcon, Loader2Icon, XIcon } from "lucide-react"
import type { SlugAvailability } from "@/hooks/use-slug-availability"
import { cn } from "@/lib/utils"

/** Cleans what the user types into something slug-like (lowercase, a-z, 0-9, dashes). */
export function sanitizeSlugInput(value: string) {
  return value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 40)
}

/** "<host>/site/" prefix + input + live availability status. */
export function SlugInput({
  id,
  name,
  origin,
  value,
  onChange,
  availability,
  autoFocus,
}: {
  id: string
  name?: string
  origin: string
  value: string
  onChange: (value: string) => void
  availability: SlugAvailability
  autoFocus?: boolean
}) {
  const bad = availability.state === "taken" || availability.state === "invalid"
  const messageId = `${id}-status`

  return (
    <div className="space-y-1.5">
      <div
        className={cn(
          "flex h-10 items-center overflow-hidden rounded-md border-2 bg-card text-sm focus-within:ring-3",
          bad
            ? "border-destructive/60 focus-within:ring-destructive/15"
            : availability.state === "available"
              ? "border-primary/60 focus-within:ring-primary/15"
              : "border-brand-forest/15 focus-within:border-primary focus-within:ring-primary/15",
        )}
      >
        <span className="shrink-0 pl-3 text-muted-foreground">{origin}/site/</span>
        <input
          id={id}
          name={name}
          required
          autoFocus={autoFocus}
          autoComplete="off"
          spellCheck={false}
          maxLength={40}
          placeholder="your-name"
          className="h-full min-w-0 flex-1 bg-transparent outline-none"
          value={value}
          aria-invalid={bad || undefined}
          aria-describedby={messageId}
          onChange={(e) => onChange(sanitizeSlugInput(e.target.value))}
        />
        <span className="grid w-9 shrink-0 place-items-center" aria-hidden>
          {availability.state === "checking" && <Loader2Icon className="size-4 animate-spin text-muted-foreground" />}
          {availability.state === "available" && <CheckIcon className="size-4 text-primary" />}
          {bad && <XIcon className="size-4 text-destructive" />}
        </span>
      </div>
      <p
        id={messageId}
        aria-live="polite"
        className={cn(
          "min-h-5 text-sm",
          bad || availability.state === "error" ? "text-destructive" : "text-muted-foreground",
          availability.state === "available" && "text-primary",
        )}
      >
        {availability.state === "checking" && "Checking availability…"}
        {availability.state === "available" && "Available"}
        {(bad || availability.state === "error") && "message" in availability && availability.message}
        {availability.state === "idle" && "Lowercase letters, numbers and dashes."}
      </p>
    </div>
  )
}
