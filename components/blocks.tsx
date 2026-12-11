import { cn } from "@/lib/utils"

/** A block placed in the `bg-grid` cells: column offset from the center line, row from the top. */
export type Block = { col: number; row: number; className: string; size?: number }

/**
 * Decorative squares that snap to the `bg-grid` background.
 * Put it inside a `relative` element that has `bg-grid` (same --grid-size).
 */
export function Blocks({ blocks, cell = 48, className }: { blocks: Block[]; cell?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {blocks.map((b, i) => (
        <span
          key={i}
          className={cn("absolute", b.className)}
          style={{
            left: `calc(50% + ${b.col * cell + 1}px)`,
            top: b.row * cell + 1,
            width: (b.size ?? 1) * cell - 1,
            height: (b.size ?? 1) * cell - 1,
          }}
        />
      ))}
    </div>
  )
}
