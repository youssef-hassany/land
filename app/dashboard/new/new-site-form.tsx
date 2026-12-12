"use client"

import { useActionState, useState } from "react"
import { Loader2Icon, StoreIcon, UserIcon } from "lucide-react"
import { createSite, type CreateSiteState } from "@/lib/actions/sites"
import { slugify } from "@/lib/schema"
import type { ThemeKind } from "@/themes/types"
import { useSlugAvailability } from "@/hooks/use-slug-availability"
import { SlugInput } from "@/components/slug-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"

const KINDS = [
  { value: "portfolio", icon: UserIcon, title: "Portfolio", body: "For you: your work, experience and skills." },
  { value: "brand", icon: StoreIcon, title: "Brand", body: "For a business or product: a landing page." },
] as const

export function NewSiteForm({ origin }: { origin: string }) {
  const [state, action, pending] = useActionState<CreateSiteState, FormData>(createSite, {})
  const [kind, setKind] = useState<ThemeKind>("portfolio")
  const [name, setName] = useState(state.values?.name ?? "")
  const [slug, setSlug] = useState(state.values?.slug ?? "")
  const [slugTouched, setSlugTouched] = useState(false)
  const availability = useSlugAvailability(slug)
  const slugBad = availability.state === "taken" || availability.state === "invalid"
  const serverSlugError = state.values?.slug === slug ? state.fields?.slug : undefined

  return (
    <form action={action}>
      <FieldGroup>
        <FieldSet>
          <FieldLegend variant="label">What is it for?</FieldLegend>
          <div className="grid gap-3 sm:grid-cols-2">
            {KINDS.map((k) => (
              <label
                key={k.value}
                className="flex cursor-pointer items-start gap-3 rounded-lg border-2 border-brand-forest/20 bg-card p-4 transition hover:border-brand-forest/50 has-checked:border-brand-forest has-checked:bg-secondary has-checked:shadow-block-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/40"
              >
                {/* defaultChecked follows the state, so the choice survives the form reset after a failed submit. */}
                <input
                  type="radio"
                  name="kind"
                  value={k.value}
                  defaultChecked={kind === k.value}
                  onChange={() => setKind(k.value)}
                  className="peer sr-only"
                />
                <span className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-brand-forest/30 text-muted-foreground peer-checked:border-brand-forest peer-checked:bg-primary peer-checked:text-primary-foreground">
                  <k.icon className="size-4" />
                </span>
                <span>
                  <span className="block font-medium">{k.title}</span>
                  <span className="block text-sm text-muted-foreground">{k.body}</span>
                </span>
              </label>
            ))}
          </div>
          <FieldDescription>You can switch later by picking another theme.</FieldDescription>
        </FieldSet>

        <Field data-invalid={!!state.fields?.name || undefined}>
          <FieldLabel htmlFor="name">Site name</FieldLabel>
          <Input
            id="name"
            name="name"
            required
            maxLength={60}
            placeholder={kind === "brand" ? "Northpour Coffee" : "My portfolio"}
            className="h-10"
            value={name}
            aria-invalid={!!state.fields?.name || undefined}
            onChange={(e) => {
              setName(e.target.value)
              if (!slugTouched) setSlug(slugify(e.target.value))
            }}
          />
          <FieldDescription>
            {kind === "brand"
              ? "We'll also fill it in as your brand name. You can change that in the editor."
              : "Only you see this, in your dashboard."}
          </FieldDescription>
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
