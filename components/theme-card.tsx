import Link from "next/link"
import type { ThemeMeta } from "@/themes/types"
import { ThemeThumbnail } from "@/components/theme-thumbnail"

/** Clickable theme preview card, used on the landing page and the themes gallery. */
export function ThemeCard({ meta, showAuthor = false }: { meta: ThemeMeta; showAuthor?: boolean }) {
  return (
    <div className="group relative overflow-hidden block-card block-hover">
      <ThemeThumbnail themeId={meta.id} />
      <div className="flex items-center justify-between gap-3 border-t-2 border-brand-forest px-4 py-3">
        <div className="min-w-0">
          {/* Stretched link: the thumbnail contains links, and links can't be nested. */}
          <Link href={`/themes/${meta.id}`} className="font-medium after:absolute after:inset-0">
            {meta.name}
          </Link>
          {showAuthor && <span className="ml-2 text-xs text-muted-foreground">by {meta.author}</span>}
          <p className="text-sm text-muted-foreground">{meta.description}</p>
        </div>
        <span className="flex shrink-0">
          {meta.swatch.map((c) => (
            <span key={c} className="size-4 border border-brand-forest/20" style={{ background: c }} />
          ))}
        </span>
      </div>
    </div>
  )
}
