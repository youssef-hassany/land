"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState, useTransition } from "react"
import { toast } from "sonner"
import {
  ArrowLeftIcon,
  AtSignIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  EyeIcon,
  Loader2Icon,
  MonitorIcon,
  MoreHorizontalIcon,
  PencilIcon,
  SmartphoneIcon,
  Trash2Icon,
} from "lucide-react"
import type { PortfolioData } from "@/lib/schema"
import type { SiteDetail } from "@/lib/sites"
import { deleteSite, saveSite, setSitePublished } from "@/lib/actions/sites"
import { getTheme, themeKind } from "@/themes/registry"
import { sampleDataFor } from "@/themes/sample-data"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"
import { ContentForm } from "./content-form"
import { ThemePicker } from "./theme-picker"
import { PreviewFrame, type Device } from "./preview-frame"
import { ChangeAddressDialog } from "./change-address-dialog"
import { ResumeImport } from "./resume-import"

type Draft = { name: string; theme: string; data: PortfolioData }

export function SiteEditor({ site, baseUrl, host }: { site: SiteDetail; baseUrl: string; host: string }) {
  const [slug, setSlug] = useState(site.slug)
  const [addressOpen, setAddressOpen] = useState(false)
  const siteUrl = `${baseUrl}/site/${slug}`
  const [draft, setDraft] = useState<Draft>({ name: site.name, theme: site.theme, data: site.data })
  const [saved, setSaved] = useState(() => JSON.stringify(draft))
  const [published, setPublished] = useState(site.published)
  const [device, setDevice] = useState<Device>("desktop")
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit")
  const [confirmDelete, setConfirmDelete] = useState(false)
  // Bumped when the whole form is replaced, so inputs with local state re-initialize.
  const [formKey, setFormKey] = useState(0)
  const [saving, startSaving] = useTransition()
  const [publishing, startPublishing] = useTransition()
  const [deleting, startDeleting] = useTransition()

  const dirty = useMemo(() => JSON.stringify(draft) !== saved, [draft, saved])
  const { Component: ThemeComponent } = getTheme(draft.theme)
  const kind = themeKind(draft.theme)

  const save = useCallback(
    () =>
      new Promise<boolean>((resolve) => {
        startSaving(async () => {
          const snapshot = JSON.stringify(draft)
          const result = await saveSite(site.id, draft)
          if (result.ok) {
            setSaved(snapshot)
            resolve(true)
          } else {
            toast.error(result.error)
            resolve(false)
          }
        })
      }),
    [draft, site.id],
  )

  function togglePublished() {
    startPublishing(async () => {
      if (dirty && !(await save())) return
      const result = await setSitePublished(site.id, !published)
      if (!result.ok) return void toast.error(result.error)
      setPublished(!published)
      toast.success(published ? "Your site is now a draft" : "Your site is live!", {
        description: published ? undefined : siteUrl,
      })
    })
  }

  // Cmd/Ctrl+S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        if (dirty && !saving) save().then((ok) => ok && toast.success("Saved"))
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [dirty, saving, save])

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [dirty])

  const status = saving ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-brand-forest bg-background px-3 py-2 sm:px-4">
        <Button variant="ghost" size="icon-sm" render={<Link href="/dashboard" />} nativeButton={false} aria-label="Back to your sites">
          <ArrowLeftIcon />
        </Button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            maxLength={60}
            aria-label="Site name"
            className="h-8 min-w-0 max-w-56 rounded-md border-2 border-transparent bg-transparent px-2 font-medium outline-none hover:border-brand-forest/15 focus:border-primary"
          />
          <Badge variant={published ? "default" : "secondary"} className="shrink-0">
            {published ? "Live" : "Draft"}
          </Badge>
          <button
            type="button"
            onClick={() => setAddressOpen(true)}
            title="Change address"
            className="hidden max-w-56 shrink truncate rounded-sm px-1 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground sm:inline"
          >
            /site/{slug}
          </button>
          <span
            className={cn(
              "hidden truncate text-xs md:inline",
              dirty ? "text-amber-600" : "text-muted-foreground",
            )}
          >
            {status}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="hidden items-center gap-0.5 rounded-md border-2 border-brand-forest/15 p-0.5 lg:flex">
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Desktop preview"
              aria-pressed={device === "desktop"}
              className={cn(device === "desktop" && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground")}
              onClick={() => setDevice("desktop")}
            >
              <MonitorIcon />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Mobile preview"
              aria-pressed={device === "mobile"}
              className={cn(device === "mobile" && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground")}
              onClick={() => setDevice("mobile")}
            >
              <SmartphoneIcon />
            </Button>
          </div>

          <Button variant="outline" size="sm" onClick={() => save().then((ok) => ok && toast.success("Saved"))} disabled={!dirty || saving}>
            {saving ? <Loader2Icon className="animate-spin" /> : !dirty ? <CheckIcon /> : null}
            {dirty ? "Save" : "Saved"}
          </Button>
          <Button size="sm" onClick={togglePublished} disabled={publishing}>
            {publishing && <Loader2Icon className="animate-spin" />}
            {published ? "Unpublish" : "Publish"}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}>
              <MoreHorizontalIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem disabled={!published} onClick={() => window.open(siteUrl, "_blank", "noreferrer")}>
                <ExternalLinkIcon /> Open live site
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(siteUrl).then(() => toast.success("Link copied"))}
              >
                <CopyIcon /> Copy link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAddressOpen(true)}>
                <AtSignIcon /> Change address
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
                <Trash2Icon /> Delete site
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile: switch between form and preview */}
      <div className="flex border-b-2 border-brand-forest bg-background p-2 lg:hidden">
        <div className="mx-auto flex w-full max-w-xs gap-0.5 rounded-md border-2 border-brand-forest/15 p-0.5">
          {(["edit", "preview"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setMobileView(v)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-sm py-1.5 text-sm font-medium text-muted-foreground",
                mobileView === v && "bg-primary text-primary-foreground",
              )}
            >
              {v === "edit" ? <PencilIcon className="size-4" /> : <EyeIcon className="size-4" />}
              {v === "edit" ? "Edit" : "Preview"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Form */}
        <div
          className={cn(
            "w-full overflow-y-auto bg-background lg:block lg:w-[28rem] lg:shrink-0 lg:border-r-2 lg:border-brand-forest xl:w-[32rem]",
            mobileView === "edit" ? "block" : "hidden",
          )}
        >
          <Tabs defaultValue="content" className="p-4">
            <TabsList className="w-full">
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
            </TabsList>
            <TabsContent value="content" className="pt-2">
              {/* A resume describes a person, so it has no place on a brand's page. */}
              {kind === "portfolio" && (
                <ResumeImport
                  onImport={(data) => {
                    // Keep the user's photo: a resume file doesn't carry one.
                    setDraft({ ...draft, data: { ...data, profile: { ...data.profile, avatar: draft.data.profile.avatar } } })
                    setFormKey((k) => k + 1)
                    toast.success("Resume imported", { description: "Review the details, then click Save." })
                  }}
                />
              )}
              <ContentForm key={formKey} kind={kind} data={draft.data} onChange={(data) => setDraft({ ...draft, data })} />
              <p className="mt-6 text-center text-xs text-muted-foreground">
                Want example content?{" "}
                <button
                  type="button"
                  className="font-medium text-primary hover:underline"
                  onClick={() => {
                    setDraft({ ...draft, data: sampleDataFor(getTheme(draft.theme)) })
                    setFormKey((k) => k + 1)
                  }}
                >
                  Fill with sample data
                </button>
              </p>
            </TabsContent>
            <TabsContent value="design" className="pt-2">
              <ThemePicker value={draft.theme} onChange={(theme) => setDraft({ ...draft, theme })} data={draft.data} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Live preview */}
        <div className={cn("relative min-w-0 flex-1 bg-secondary/60 lg:block", mobileView === "preview" ? "block" : "hidden")}>
          <div aria-hidden className="absolute inset-0 bg-grid" />
          <PreviewFrame device={device}>
            <ThemeComponent data={draft.data} />
          </PreviewFrame>
        </div>
      </div>

      <ChangeAddressDialog
        open={addressOpen}
        onOpenChange={setAddressOpen}
        siteId={site.id}
        slug={slug}
        published={published}
        host={host}
        onChanged={setSlug}
      />

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{site.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes the site and takes {siteUrl.replace(/^https?:\/\//, "")} offline. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={() => startDeleting(() => deleteSite(site.id))}
            >
              {deleting && <Loader2Icon className="animate-spin" />}
              Delete site
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
