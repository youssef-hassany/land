"use client"

import { useActionState, useState } from "react"
import { Loader2Icon } from "lucide-react"
import { createSite, type CreateSiteState } from "@/lib/actions/sites"
import { slugify } from "@/lib/schema"
import { useSlugAvailability } from "@/hooks/use-slug-availability"
import { SlugInput } from "@/components/slug-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"

export function NewSiteForm({ origin }: { origin: string }) {
  const [state, action, pending] = useActionState<CreateSiteState, FormData>(createSite, {})
  const [name, setName] = useState(state.values?.name ?? "")
  const [slug, setSlug] = useState(state.values?.slug ?? "")
  const [slugTouched, setSlugTouched] = useState(false)
  const availability = useSlugAvailability(slug)
  const slugBad = availability.state === "taken" || availability.state === "invalid"
  const serverSlugError = state.values?.slug === slug ? state.fields?.slug : undefined

  return (
    <form action={action}>
      <FieldGroup>
        <Field data-invalid={!!state.fields?.name || undefined}>
          <FieldLabel htmlFor="name">Site name</FieldLabel>
          <Input
            id="name"
            name="name"
            required
            maxLength={60}
            placeholder="My portfolio"
            className="h-10"
            value={name}
            aria-invalid={!!state.fields?.name || undefined}
            onChange={(e) => {
              setName(e.target.value)
              if (!slugTouched) setSlug(slugify(e.target.value))
            }}
          />
          <FieldDescription>Only you see this, in your dashboard.</FieldDescription>
          {state.fields?.name && <FieldError>{state.fields.name}</FieldError>}
        </Field>

        <Field data-invalid={slugBad || undefined}>
          <FieldLabel htmlFor="slug">Address</FieldLabel>
          <SlugInput
            id="slug"
            name="slug"
            origin={origin}
            value={slug}
            onChange={(v) => {
              setSlugTouched(true)
              setSlug(v)
            }}
            availability={availability}
          />
          {/* Server-side errors (e.g. someone took the address in the meantime). */}
          {serverSlugError && <FieldError>{serverSlugError}</FieldError>}
          <FieldDescription>You can change it later from the editor.</FieldDescription>
        </Field>

        {state.error && <FieldError>{state.error}</FieldError>}

        <Button type="submit" className="h-10" disabled={pending || slugBad || availability.state === "checking"}>
          {pending && <Loader2Icon className="animate-spin" />}
          Create and start editing
        </Button>
      </FieldGroup>
    </form>
  )
}
