import type { ComponentType } from "react"
import type { PortfolioData } from "@/lib/schema"

export type { PortfolioData }

/** What every theme component receives. */
export type ThemeProps = {
  /** The user's portfolio content. Any field or list may be empty. */
  data: PortfolioData
}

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
}

export type Theme = {
  meta: ThemeMeta
  Component: ComponentType<ThemeProps>
}
