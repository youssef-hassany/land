import type { ReactNode } from "react"
import { round, seeded } from "../utils"
import styles from "./long-play.module.css"

/** Sleeve colors: [ground, first shape, second shape, third shape]. */
export const SLEEVES = [
  ["#e23a2e", "#15110f", "#ffd9d0", "#f7b500"],
  ["#1f5fbf", "#ffd9d0", "#f7b500", "#15110f"],
  ["#ff9fb2", "#e23a2e", "#15110f", "#fff6e0"],
  ["#0f7a5c", "#f7b500", "#ff9fb2", "#15110f"],
  ["#15110f", "#ff9fb2", "#e23a2e", "#f7b500"],
  ["#fff6e0", "#1f5fbf", "#e23a2e", "#15110f"],
] as const

/** A vinyl record. The label turns; the shine on the grooves doesn't, as in real light. */
export function Record({ label, spinning = false, className = "", children }: { label: string; spinning?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div
      className={`relative aspect-square rounded-full bg-[#15110f] shadow-[0_18px_40px_rgb(60_30_0/0.35)] ${className}`}
    >
      <div className="absolute inset-[1.5%] rounded-full bg-[repeating-radial-gradient(circle,#15110f_0_2px,#2b2522_2px_3px)]" />
      {/* The gaps between songs */}
      {["inset-[13%]", "inset-[21%]", "inset-[27%]"].map((inset) => (
        <div key={inset} className={`absolute rounded-full border-2 border-[#15110f] ${inset}`} />
      ))}
      <div className="absolute inset-[1.5%] rounded-full bg-[conic-gradient(from_20deg,transparent_0_8%,rgb(255_255_255/0.28)_13%,transparent_19%_33%,rgb(255_255_255/0.12)_38%,transparent_43%_58%,rgb(255_255_255/0.28)_63%,transparent_69%_83%,rgb(255_255_255/0.12)_88%,transparent_93%)]" />
      <div className={`absolute inset-[33%] rounded-full ${spinning ? styles.spin : ""}`} style={{ background: label }}>
        {children}
        <div className="absolute inset-[47%] rounded-full bg-[#f7b500]" />
      </div>
    </div>
  )
}

/** Text that runs around the middle of the record. */
export function RoundText({ id, text, className }: { id: string; text: string; className: string }) {
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" className={`absolute inset-0 size-full ${className}`}>
      <path id={id} d="M0 72A72 72 0 1 1 0.1 72" fill="none" />
      <text fontSize="17" fill="currentColor" textLength="440" lengthAdjust="spacing">
        <textPath href={`#${id}`}>{text}</textPath>
      </text>
      <circle r="58" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle r="48" fill="none" stroke="currentColor" strokeWidth="6" />
    </svg>
  )
}

function quarter(x: number, y: number, size: number, turn: number) {
  const corners = [
    [x, y, x + size, y, x, y + size, 1],
    [x + size, y, x + size, y + size, x, y, 1],
    [x + size, y + size, x, y + size, x + size, y, 1],
    [x, y + size, x, y, x + size, y + size, 1],
  ]
  const [cx, cy, ax, ay, bx, by, sweep] = corners[turn % 4] as number[]
  return `M${cx} ${cy}L${ax} ${ay}A${size} ${size} 0 0 ${sweep} ${bx} ${by}Z`
}

/** Cover art for projects without a picture: six ways to fill a square with a few cut shapes. */
export function CoverArt({ index, seed, className }: { index: number; seed: string; className: string }) {
  const [, a, b, c] = SLEEVES[index % SLEEVES.length]!
  const random = seeded(seed)
  const pick = () => [a, b, c][Math.floor(random() * 3)]!
  const designs: (() => ReactNode)[] = [
    // A sun of stripes
    () => (
      <>
        {[150, 122, 94, 66, 38].map((r, i) => (
          <circle key={r} cx="150" cy="172" r={r} fill={[a, b, a, c, a][i]} />
        ))}
        <path d="M0 172H300V300H0Z" fill={a} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} y={186 + i * 23} width="300" height={3 + i * 3.4} fill={i % 2 ? c : b} />
        ))}
      </>
    ),
    // Falling quarter circles
    () =>
      Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={quarter((i % 4) * 75, Math.floor(i / 4) * 75, 75, Math.floor(random() * 4))} fill={pick()} />
      )),
    // Sound waves
    () =>
      Array.from({ length: 15 }, (_, i) => {
        const h = 50 + Math.abs(Math.sin(i * 0.62 + 0.4)) * 190 * (0.7 + random() * 0.3)
        return <rect key={i} x={round(9 + i * 19.2)} y={round(150 - h / 2)} width="12" height={round(h)} rx="6" fill={i % 5 === 2 ? b : i % 5 === 4 ? c : a} />
      }),
    // Arches in arches
    () =>
      [0, 1].flatMap((side) =>
        [140, 112, 84, 56, 28].map((r, i) => (
          <path
            key={`${side}-${r}`}
            d={side ? `M${160 + 140 - r} 0A${r} ${r} 0 0 0 ${160 + 140 + r} 0Z` : `M${140 - r} 300A${r} ${r} 0 0 1 ${140 + r} 300Z`}
            transform={side ? "translate(-140 0)" : undefined}
            fill={[a, b, a, c, a][i]}
          />
        )),
      ),
    // Dots that grow
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const x = i % 6
        const y = Math.floor(i / 6)
        return <circle key={i} cx={25 + x * 50} cy={25 + y * 50} r={round(4 + ((x + y) / 10) * 20)} fill={(x + y) % 4 === 3 ? c : (x + y) % 2 ? a : b} />
      }),
    // A bent road
    () =>
      [130, 104, 78, 52].map((w, i) => (
        <path key={w} d="M75 300V190A75 75 0 0 1 150 115A75 75 0 0 0 225 40V0" fill="none" strokeWidth={w} stroke={[a, b, c, a][i]} />
      )),
  ]
  return (
    <svg aria-hidden viewBox="0 0 300 300" className={className}>
      {designs[index % designs.length]!()}
    </svg>
  )
}
