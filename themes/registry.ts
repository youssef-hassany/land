import type { Theme, ThemeKind } from "./types"

import Minimal, { meta as minimalMeta } from "./minimal"
import Editorial, { meta as editorialMeta } from "./editorial"
import Terminal, { meta as terminalMeta } from "./terminal"
import Billboard, { meta as billboardMeta } from "./billboard"

/**
 * All available themes. To add yours, import it above and add one line here.
 * The first theme is the default for new sites.
 */
export const themes: Theme[] = [
  { meta: minimalMeta, Component: Minimal },
  { meta: editorialMeta, Component: Editorial },
  { meta: terminalMeta, Component: Terminal },
  { meta: billboardMeta, Component: Billboard },
]

export const DEFAULT_THEME_ID = themes[0]!.meta.id

export function getTheme(id: string): Theme {
  return themes.find((t) => t.meta.id === id) ?? themes[0]!
}

export function isThemeId(id: string) {
  return themes.some((t) => t.meta.id === id)
}

export function themeKind(id: string): ThemeKind {
  return getTheme(id).meta.kind ?? "portfolio"
}
