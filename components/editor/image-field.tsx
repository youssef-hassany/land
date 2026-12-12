"use client"
/* eslint-disable @next/next/no-img-element -- previews of user images from any domain */

import { useId, useRef, useState, type DragEvent } from "react"
import { toast } from "sonner"
import { ImageIcon, ImageUpIcon, LinkIcon, Loader2Icon, Trash2Icon } from "lucide-react"
import { resizeImage } from "@/lib/resize-image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { cn } from "@/lib/utils"

const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/gif"]
const MAX_INPUT_BYTES = 20 * 1024 * 1024

async function upload(file: File, maxSide: number): Promise<string> {
  if (!ACCEPTED.includes(file.type)) throw new Error("Use a PNG, JPEG, WebP or GIF image")
  if (file.size > MAX_INPUT_BYTES) throw new Error("That image is over 20 MB")

  const blob = await resizeImage(file, maxSide)
  const body = new FormData()
  body.append("file", blob, "image")
  const res = await fetch("/api/uploads", { method: "POST", body })
  const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
  if (!res.ok || !json.url) throw new Error(json.error ?? "Upload failed")
  return json.url
}

/** Image picker: upload a file (resized in the browser) or paste a link. */
export function ImageField({
  label,
  value,
  onChange,
  description,
  shape = "wide",
}: {
  label: string
  value: string
  onChange: (value: string) => void
  description?: string
  /** "avatar" = small square preview, resized to 512px. "logo" = the same, but never cropped. "wide" = 16:9 preview, resized to 1600px. */
  shape?: "avatar" | "logo" | "wide"
}) {
  const id = useId()
  const small = shape !== "wide"
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [linkMode, setLinkMode] = useState(() => /^https?:\/\//i.test(value))
  const [broken, setBroken] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setUploading(true)
    try {
      onChange(await upload(file, small ? 512 : 1600))
      setBroken(false)
      setLinkMode(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const preview = (
    <button
      type="button"
      onClick={() => fileRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      disabled={uploading}
      aria-label={value ? `Replace ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
      className={cn(
        "group/preview relative grid shrink-0 place-items-center overflow-hidden rounded-md border-2 border-dashed bg-secondary/50 text-muted-foreground transition outline-none focus-visible:ring-3 focus-visible:ring-primary/20",
        small ? "size-20" : "aspect-video w-full",
        dragging ? "border-primary bg-secondary" : "border-brand-forest/25 hover:border-primary",
        value && !broken && "border-solid",
      )}
    >
      {value && !broken ? (
        <img src={value} alt="" className={cn("absolute inset-0 size-full", shape === "logo" ? "object-contain p-1" : "object-cover")} onError={() => setBroken(true)} />
      ) : (
        <span className="flex flex-col items-center gap-1 p-2 text-center text-xs">
          {broken ? <ImageIcon className="size-5" /> : <ImageUpIcon className="size-5" />}
          {broken ? "Can't load image" : shape === "wide" && "Drop an image or click to upload"}
        </span>
      )}
      {uploading && (
        <span className="absolute inset-0 grid place-items-center bg-background/70">
          <Loader2Icon className="size-5 animate-spin text-primary" />
        </span>
      )}
    </button>
  )

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        ref={fileRef}
        id={id}
        type="file"
        accept={ACCEPTED.join(",")}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div className={cn("flex gap-3", small ? "items-center" : "flex-col")}>
        {preview}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
            <ImageUpIcon data-icon="inline-start" />
            {value ? "Replace" : "Upload"}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setLinkMode((v) => !v)} aria-pressed={linkMode}>
            <LinkIcon data-icon="inline-start" /> Link
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange("")
                setBroken(false)
              }}
              className="text-destructive hover:text-destructive"
            >
              <Trash2Icon data-icon="inline-start" /> Remove
            </Button>
          )}
        </div>
      </div>
      {linkMode && (
        <Input
          type="url"
          aria-label={`${label} link`}
          placeholder="https://…"
          value={value.startsWith("/api/uploads/") ? "" : value}
          onChange={(e) => {
            setBroken(false)
            onChange(e.target.value)
          }}
        />
      )}
      {description && <FieldDescription>{description}</FieldDescription>}
    </Field>
  )
}
