"use client"

import { CheckIcon } from "lucide-react"
import { themes } from "@/themes/registry"
import type { PortfolioData } from "@/lib/schema"
import { ThemeThumbnail } from "@/components/theme-thumbnail"
import { cn } from "@/lib/utils"

export function ThemePicker({
  value,
  onChange,
  data,
}: {
  value: string
  onChange: (id: string) => void
  data: PortfolioData
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {themes.map(({ meta }) => {
        const active = meta.id === value
        return (
          <div
            key={meta.id}
            className={cn(
              "group relative overflow-hidden rounded-2xl border bg-card shadow-xs transition has-focus-visible:ring-3 has-focus-visible:ring-ring/40",
              active ? "border-primary ring-2 ring-primary" : "hover:border-primary/40",
            )}
          >
            <ThemeThumbnail themeId={meta.id} data={data} />
            <div className="flex items-start justify-between gap-3 border-t p-3">
              <div>
                {/* Stretched button: the thumbnail contains links, which can't sit inside a button. */}
                <button
                  type="button"
                  onClick={() => onChange(meta.id)}
                  aria-pressed={active}
                  className="text-left font-medium outline-none after:absolute after:inset-0"
                >
                  {meta.name}
                </button>
                <p className="text-xs text-muted-foreground">{meta.description}</p>
              </div>
              {active ? (
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <CheckIcon className="size-3" />
                </span>
              ) : (
                <span className="flex shrink-0 -space-x-1">
                  {meta.swatch.map((c) => (
                    <span key={c} className="size-4 rounded-full border border-black/10" style={{ background: c }} />
                  ))}
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
