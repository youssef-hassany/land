"use client"

import { useEffect, useState } from "react"
import { slugSchema } from "@/lib/schema"

export type SlugAvailability =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "available" }
  | { state: "invalid" | "taken" | "error"; message: string }

type Result = { slug: string; availability: SlugAvailability }

/**
 * Live "is this address free?" check. Waits `delay` ms after the last
 * keystroke, cancels requests that are out of date, and skips the network
 * for addresses that are invalid or unchanged.
 */
export function useSlugAvailability(
  slug: string,
  { siteId, currentSlug, delay = 400 }: { siteId?: string; currentSlug?: string; delay?: number } = {},
): SlugAvailability {
  const [result, setResult] = useState<Result | null>(null)

  const unchanged = !slug || slug === currentSlug
  const local = slugSchema.safeParse(slug)
  const needsCheck = !unchanged && local.success

  useEffect(() => {
    if (!needsCheck) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ slug })
      if (siteId) params.set("siteId", siteId)
      try {
        const res = await fetch(`/api/slug-check?${params}`, { signal: controller.signal })
        const json = (await res.json()) as { status: string; message?: string }
        setResult({
          slug,
          availability:
            json.status === "available"
              ? { state: "available" }
              : { state: json.status === "taken" ? "taken" : "invalid", message: json.message ?? "Unavailable" },
        })
      } catch (err) {
        if (controller.signal.aborted) return
        setResult({ slug, availability: { state: "error", message: "Couldn't check right now" } })
        console.error(err)
      }
    }, delay)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [slug, siteId, delay, needsCheck])

  if (unchanged) return { state: "idle" }
  if (!local.success) return { state: "invalid", message: local.error.issues[0]?.message ?? "Invalid address" }
  if (result?.slug === slug) return result.availability
  return { state: "checking" }
}
