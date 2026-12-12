"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"

export type Device = "desktop" | "mobile"

const DEVICE_WIDTH: Record<Device, number> = { desktop: 1280, mobile: 390 }
const MOBILE_HEIGHT = 844
const BLANK = "<!DOCTYPE html><html><head><base target=\"_blank\"></head><body></body></html>"

/** Copies the page's stylesheets and <html> classes into another document. */
function mirrorStyles(target: Document) {
  target.head.querySelectorAll("[data-land-style]").forEach((n) => n.remove())
  document.head.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
    const clone = node.cloneNode(true) as HTMLElement
    clone.setAttribute("data-land-style", "")
    target.head.appendChild(clone)
  })
  target.documentElement.className = document.documentElement.className
}

/**
 * Renders children inside an iframe so the theme gets its own viewport:
 * media queries, min-h-screen and so on behave like on the real site.
 * The app's stylesheets are copied in, and the frame is scaled to fit.
 */
export function PreviewFrame({ device, children }: { device: Device; children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [doc, setDoc] = useState<Document | null>(null)
  const [box, setBox] = useState({ width: 0, height: 0 })

  // Track the available space.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      setBox({ width, height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Grab the iframe document once it has loaded.
  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    const ready = () => {
      const d = iframe.contentDocument
      if (d?.body) setDoc(d)
    }
    if (iframe.contentDocument?.readyState === "complete" && iframe.contentDocument.body) ready()
    iframe.addEventListener("load", ready)
    return () => iframe.removeEventListener("load", ready)
  }, [])

  // Mirror the app's stylesheets (and font classes) into the iframe, and keep them in sync.
  useEffect(() => {
    if (!doc) return
    const sync = () => mirrorStyles(doc)
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(document.head, { childList: true, subtree: true, characterData: true })
    return () => mo.disconnect()
  }, [doc])

  // In-page links (#about) would leave the blank iframe document, so scroll to their target instead.
  useEffect(() => {
    if (!doc) return
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute("href")
      if (!href) return
      e.preventDefault()
      doc.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" })
    }
    doc.addEventListener("click", onClick)
    return () => doc.removeEventListener("click", onClick)
  }, [doc])

  const width = DEVICE_WIDTH[device]
  const mobile = device === "mobile"
  // Desktop: fill the pane at 1280px wide. Mobile: a 390x844 phone that fits inside the pane.
  const scale = !box.width
    ? 0
    : mobile
      ? Math.min(1, (box.width - 32) / width, (box.height - 32) / MOBILE_HEIGHT)
      : Math.min(1, box.width / width)
  const height = mobile ? MOBILE_HEIGHT : scale ? box.height / scale : 0

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <div
        className={mobile ? "absolute top-4 left-1/2 origin-top" : "absolute top-0 left-0 origin-top-left"}
        style={{
          width,
          height,
          transform: mobile ? `translateX(-50%) scale(${scale})` : `scale(${scale})`,
          visibility: scale > 0 ? "visible" : "hidden",
        }}
      >
        <iframe
          ref={iframeRef}
          title="Site preview"
          srcDoc={BLANK}
          className={
            mobile
              ? "size-full rounded-[2rem] border-8 border-neutral-900 bg-white shadow-2xl"
              : "size-full bg-white"
          }
        />
      </div>
      {doc && createPortal(children, doc.body)}
    </div>
  )
}
