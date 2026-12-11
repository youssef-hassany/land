"use client"

import { useActionState, useState } from "react"
import { Loader2Icon } from "lucide-react"
import { createSite, type CreateSiteState } from "@/lib/actions/sites"
import { slugify } from "@/lib/schema"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"

export function NewSiteForm({ origin }: { origin: string }) {
  const [state, action, pending] = useActionState<CreateSiteState, FormData>(createSite, {})
  const [name, setName] = useState(state.values?.name ?? "")
  const [slug, setSlug] = useState(state.values?.slug ?? "")
  const [slugTouched, setSlugTouched] = useState(false)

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

        <Field data-invalid={!!state.fields?.slug || undefined}>
          <FieldLabel htmlFor="slug">Address</FieldLabel>
          <div className="flex h-10 items-center overflow-hidden rounded-md border-2 border-brand-forest/15 bg-card text-sm focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15">
            <span className="shrink-0 pl-3 text-muted-foreground">{origin}/site/</span>
            <input
              id="slug"
              name="slug"
              required
              minLength={3}
              maxLength={40}
              placeholder="your-name"
              className="h-full min-w-0 flex-1 bg-transparent pr-3 outline-none"
              value={slug}
              aria-invalid={!!state.fields?.slug || undefined}
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
              }}
            />
          </div>
          <FieldDescription>Lowercase letters, numbers and dashes. This can&apos;t be changed later.</FieldDescription>
          {state.fields?.slug && <FieldError>{state.fields.slug}</FieldError>}
        </Field>

        {state.error && <FieldError>{state.error}</FieldError>}

        <Button type="submit" className="h-10" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" />}
          Create and start editing
        </Button>
      </FieldGroup>
    </form>
  )
}
