import type { Theme, ThemeKind } from "./types"
import { clothingSampleData } from "./sample-data"

import Minimal, { meta as minimalMeta } from "./minimal"
import Editorial, { meta as editorialMeta } from "./editorial"
import Terminal, { meta as terminalMeta } from "./terminal"
import Billboard, { meta as billboardMeta } from "./billboard"
import Selvedge, { meta as selvedgeMeta } from "./selvedge"

/**
 * All available themes. To add yours, import it above and add one line here.
 * New sites start on the first theme of the kind the user picks.
 */
export const themes: Theme[] = [
  { meta: minimalMeta, Component: Minimal },
  { meta: editorialMeta, Component: Editorial },
  { meta: terminalMeta, Component: Terminal },
  { meta: billboardMeta, Component: Billboard },
  { meta: selvedgeMeta, Component: Selvedge, sample: clothingSampleData },
]

export function getTheme(id: string): Theme {
  return themes.find((t) => t.meta.id === id) ?? themes[0]!
}

export function isThemeId(id: string) {
  return themes.some((t) => t.meta.id === id)
}

export function themeKind(id: string): ThemeKind {
  return getTheme(id).meta.kind ?? "portfolio"
}

/** The theme a new site of this kind starts with. */
export function defaultThemeId(kind: ThemeKind) {
  return (themes.find((t) => (t.meta.kind ?? "portfolio") === kind) ?? themes[0]!).meta.id
}
