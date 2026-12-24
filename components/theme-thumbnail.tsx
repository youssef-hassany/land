"use client"

import { useEffect, useRef, useState } from "react"
import { getTheme } from "@/themes/registry"
import { sampleDataFor } from "@/themes/sample-data"
import type { PortfolioData } from "@/lib/schema"
import { cn } from "@/lib/utils"

const RENDER_WIDTH = 1280

/** A scaled-down, non-interactive render of a theme, used for previews in grids. */
export function ThemeThumbnail({
  themeId,
  data,
  className,
}: {
  themeId: string
  data?: PortfolioData
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const theme = getTheme(themeId)
  const { Component } = theme

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(el.clientWidth / RENDER_WIDTH)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={ref} className={cn("relative aspect-[4/3] overflow-hidden bg-muted", className)} aria-hidden>
      {scale > 0 && (
        <div
          inert
          // --loop: themes pause their endless animations here, so a page full of thumbnails stays light.
          className="pointer-events-none absolute top-0 left-0 origin-top-left select-none [--loop:paused]"
          style={{ width: RENDER_WIDTH, transform: `scale(${scale})` }}
        >
          <Component data={data ?? sampleDataFor(theme)} />
        </div>
      )}
    </div>
  )
}
