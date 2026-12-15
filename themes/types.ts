import type { ComponentType } from "react"
import type { PortfolioData } from "@/lib/schema"

export type { PortfolioData }

/** What every theme component receives. */
export type ThemeProps = {
  /** The user's portfolio content. Any field or list may be empty. */
  data: PortfolioData
}

/**
 * Who a theme is for. "portfolio" themes present a person, "brand" themes
 * present a company or product. Both get the same data; the editor's labels,
 * the sample content and the search metadata adapt.
 */
export type ThemeKind = "portfolio" | "brand"

export type ThemeMeta = {
  /** Unique, URL-safe id. Must match the theme's folder name. */
  id: string
  /** Display name shown in the theme picker. */
  name: string
  /** One sentence describing the look. */
  description: string
  /** Your name or GitHub handle. */
  author: string
  /** Swatch colors used in the theme picker: [background, text, accent]. */
  swatch: [string, string, string]
  /** Defaults to "portfolio". */
  kind?: ThemeKind
}

export type Theme = {
  meta: ThemeMeta
  Component: ComponentType<ThemeProps>
  /** Demo content for this theme, when the default for its kind doesn't fit. */
  sample?: PortfolioData
}
