"use client"

import { useRef, useState, type DragEvent, type ReactNode } from "react"
import { toast } from "sonner"
import { FileUpIcon, Loader2Icon, TriangleAlertIcon } from "lucide-react"
import type { PortfolioData } from "@/lib/schema"
import { Button } from "@/components/ui/button"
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

const ACCEPT = ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"

type Parsed = { data: PortfolioData; warnings: string[] }

function hasContent(d: PortfolioData) {
  return !!(d.profile.name || d.profile.bio || d.experience.length || d.education.length || d.skills.length || d.projects.length)
}

/** "Import from resume" card + review dialog. Calls onImport only after the user confirms. */
export function ResumeImport({ onImport }: { onImport: (data: PortfolioData) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [parsed, setParsed] = useState<Parsed | null>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setLoading(true)
    try {
      const body = new FormData()
      body.append("file", file)
      const res = await fetch("/api/resume", { method: "POST", body })
      const json = (await res.json().catch(() => ({}))) as Partial<Parsed> & { error?: string }
      if (!res.ok || !json.data) throw new Error(json.error ?? "Import failed")
      if (!hasContent(json.data)) {
        throw new Error("We couldn't find anything we recognize in this file. Try a PDF exported from Word or Google Docs.")
      }
      setParsed({ data: json.data, warnings: json.warnings ?? [] })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed")
    } finally {
      setLoading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "mb-4 flex items-center gap-4 rounded-lg border-2 border-dashed p-4 transition",
          dragging ? "border-primary bg-secondary" : "border-brand-forest/30 bg-secondary/40",
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-md border-2 border-brand-forest bg-brand-sun text-brand-forest">
          <FileUpIcon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-heading font-semibold">Import from your resume</p>
          <p className="text-sm text-muted-foreground">PDF or Word. You&apos;ll review it before anything changes.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={loading}>
          {loading && <Loader2Icon className="animate-spin" />}
          {loading ? "Reading…" : "Choose file"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-label="Resume file"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <AlertDialog open={!!parsed} onOpenChange={(open) => !open && setParsed(null)}>
        {parsed && (
          <AlertDialogContent className="max-h-[85dvh] grid-rows-[auto_1fr_auto] data-[size=default]:sm:max-w-xl">
            <AlertDialogHeader className="text-left sm:place-items-start sm:text-left">
              <AlertDialogTitle>Here&apos;s what we found</AlertDialogTitle>
              <AlertDialogDescription>
                Importing replaces the content in the form (your photo stays). Nothing is saved until you click Save.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <ImportSummary {...parsed} />
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  onImport(parsed.data)
                  setParsed(null)
                }}
              >
                Replace content
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>
    </>
  )
}

function Group({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <section className="space-y-1.5">
      <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
        {count !== undefined && (
          <span className="rounded-sm bg-primary px-1.5 py-px text-[10px] text-primary-foreground tabular-nums">{count}</span>
        )}
      </h3>
      {children}
    </section>
  )
}

function ImportSummary({ data, warnings }: Parsed) {
  const { profile } = data
  const range = (s: string, e: string) => [s, e || (s ? "Present" : "")].filter(Boolean).join(" – ")
  const none = <p className="text-sm text-muted-foreground">Nothing found</p>

  return (
    <div className="-mx-6 space-y-5 overflow-y-auto border-y-2 border-brand-forest/10 px-6 py-4 text-sm">
      {warnings.length > 0 && (
        <div className="flex gap-2 rounded-md border-2 border-amber-300 bg-amber-50 p-3 text-amber-900">
          <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
          <ul className="space-y-0.5">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
            <li>You can fill in anything missing by hand.</li>
          </ul>
        </div>
      )}

      <Group title="Profile">
        <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1">
          {(
            [
              ["Name", profile.name],
              ["Headline", profile.headline],
              ["Location", profile.location],
              ["Email", profile.email],
              ["About", profile.bio],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className={cn("min-w-0", value ? "line-clamp-2" : "text-muted-foreground/60")}>{value || "—"}</dd>
            </div>
          ))}
        </dl>
      </Group>

      <Group title="Experience" count={data.experience.length}>
        {data.experience.length ? (
          <ul className="space-y-1">
            {data.experience.map((e, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span className="min-w-0 truncate">
                  <span className="font-medium">{e.role}</span>
                  {e.company && <span className="text-muted-foreground"> · {e.company}</span>}
                </span>
                <span className="shrink-0 text-muted-foreground tabular-nums">{range(e.start, e.end)}</span>
              </li>
            ))}
          </ul>
        ) : (
          none
        )}
      </Group>

      <Group title="Education" count={data.education.length}>
        {data.education.length ? (
          <ul className="space-y-1">
            {data.education.map((e, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span className="min-w-0 truncate">
                  <span className="font-medium">{e.school}</span>
                  {e.degree && <span className="text-muted-foreground"> · {e.degree}</span>}
                </span>
                <span className="shrink-0 text-muted-foreground tabular-nums">{range(e.start, e.end)}</span>
              </li>
            ))}
          </ul>
        ) : (
          none
        )}
      </Group>

      {data.projects.length > 0 && (
        <Group title="Projects" count={data.projects.length}>
          <p>{data.projects.map((p) => p.name).join(", ")}</p>
        </Group>
      )}

      <Group title="Skills" count={data.skills.length}>
        {data.skills.length ? (
          <ul className="flex flex-wrap gap-1">
            {data.skills.map((s) => (
              <li key={s} className="rounded-sm border border-brand-forest/20 bg-secondary px-1.5 py-0.5 text-xs">
                {s}
              </li>
            ))}
          </ul>
        ) : (
          none
        )}
      </Group>

      {data.links.length > 0 && (
        <Group title="Links" count={data.links.length}>
          <ul className="space-y-0.5">
            {data.links.map((l) => (
              <li key={l.url} className="truncate">
                <span className="text-muted-foreground">{l.label}:</span> {l.url.replace(/^https?:\/\//, "")}
              </li>
            ))}
          </ul>
        </Group>
      )}
    </div>
  )
}
