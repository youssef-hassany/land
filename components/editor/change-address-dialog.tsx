"use client"

import { useId, useState, useTransition } from "react"
import { toast } from "sonner"
import { Loader2Icon, TriangleAlertIcon } from "lucide-react"
import { changeSiteSlug } from "@/lib/actions/sites"
import { useSlugAvailability } from "@/hooks/use-slug-availability"
import { SlugInput } from "@/components/slug-input"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export function ChangeAddressDialog({
  open,
  onOpenChange,
  siteId,
  slug,
  published,
  host,
  onChanged,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  siteId: string
  slug: string
  published: boolean
  host: string
  onChanged: (slug: string) => void
}) {
  const id = useId()
  const [draft, setDraft] = useState(slug)
  const [saving, startSaving] = useTransition()
  const availability = useSlugAvailability(draft, { siteId, currentSlug: slug })
  const canSave = availability.state === "available" && !saving

  function openChange(next: boolean) {
    if (saving) return
    if (next) setDraft(slug)
    onOpenChange(next)
  }

  function save(e: React.FormEvent) {
    e.preventDefault()
    if (!canSave) return
    startSaving(async () => {
      const result = await changeSiteSlug(siteId, draft)
      if (!result.ok) return void toast.error(result.error)
      onChanged(result.slug)
      onOpenChange(false)
      toast.success("Address updated", { description: `${host}/site/${result.slug}` })
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={openChange}>
      <AlertDialogContent className="data-[size=default]:sm:max-w-lg">
        <form onSubmit={save} className="grid gap-6">
          <AlertDialogHeader className="text-left sm:place-items-start sm:text-left">
            <AlertDialogTitle>Change address</AlertDialogTitle>
            <AlertDialogDescription>Choose a new address for this site.</AlertDialogDescription>
          </AlertDialogHeader>

          <div className="grid gap-3">
            <label htmlFor={id} className="sr-only">
              New address
            </label>
            <SlugInput id={id} origin={host} value={draft} onChange={setDraft} availability={availability} autoFocus />
            {published && draft !== slug && (
              <p className="flex gap-2 rounded-md border-2 border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
                <span>
                  Your site is live. The current link <strong>{host}/site/{slug}</strong> will stop working right away.
                </span>
              </p>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={saving}>
              Cancel
            </AlertDialogCancel>
            <Button type="submit" disabled={!canSave}>
              {saving && <Loader2Icon className="animate-spin" />}
              Save address
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
