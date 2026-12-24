import type { ReactNode } from "react"
import { round, seeded } from "../utils"
import styles from "./dahlia.module.css"

/** Flowers are drawn around 0,0 with a radius of about 100. */

/** Mixes two hex colors. */
function mix(a: string, b: string, t: number) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
  const parts = [0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t))
  return `#${parts.map((v) => v.toString(16).padStart(2, "0")).join("")}`
}

type Petal = {
  /** Outline of one petal, pointing up from the middle. */
  d: string
  count: number
  base: string
  tip: string
  length: number
  offset?: number
  vein?: string
  /** The shaded hollow of a cupped petal. */
  fold?: string
}

/** A ring of equal petals, shaded from the base to the tip. */
function Ring({ id, petal, delay = 0, live }: { id: string; petal: Petal; delay?: number; live: boolean }) {
  const { d, count, base, tip, length, offset = 0, vein, fold } = petal
  return (
    <g className={live ? styles.ring : undefined} style={live ? { animationDelay: `${delay}ms` } : undefined}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={round(-length * 0.25)} x2="0" y2={round(-length)}>
        <stop offset="0" stopColor={base} />
        <stop offset="1" stopColor={tip} />
      </linearGradient>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`rotate(${round(offset + (i * 360) / count)})`}>
          <path d={d} fill={`url(#${id})`} stroke={mix(base, "#2a0418", 0.35)} strokeOpacity="0.4" strokeWidth="0.35" />
          {fold && <path d={fold} fill={mix(base, "#4a0420", 0.3)} opacity="0.38" />}
          {vein && <path d={vein} fill="none" stroke={base} strokeOpacity="0.5" strokeWidth="0.6" />}
        </g>
      ))}
    </g>
  )
}

type FlowerProps = { id: string; colors: [deep: string, light: string]; live?: boolean }

/** Row on row of pointed, folded petals. */
function DahliaBloom({ id, colors: [deep, light], live = false }: FlowerProps) {
  const rings = 11
  return Array.from({ length: rings }, (_, i) => {
    const t = i / (rings - 1) // 0 is the outside
    const length = 100 * (1 - t) ** 0.82 + 11
    const count = Math.round(23 - t * 14)
    const w = Math.min(length * 0.19, ((Math.PI * length) / count) * 1.08)
    const l = -length
    return (
      <Ring
        key={i}
        id={`${id}-${i}`}
        live={live}
        delay={(rings - i) * 70}
        petal={{
          count,
          length,
          offset: i * 7.8 + (i % 2) * (180 / count),
          d: `M0 0C${round(-w * 0.5)} ${round(l * 0.3)} ${round(-w * 1.05)} ${round(l * 0.55)} ${round(-w * 0.95)} ${round(l * 0.8)}C${round(-w * 0.85)} ${round(l * 0.93)} ${round(-w * 0.3)} ${round(l * 0.95)} 0 ${round(l)}C${round(w * 0.3)} ${round(l * 0.95)} ${round(w * 0.85)} ${round(l * 0.93)} ${round(w * 0.95)} ${round(l * 0.8)}C${round(w * 1.05)} ${round(l * 0.55)} ${round(w * 0.5)} ${round(l * 0.3)} 0 0Z`,
          fold: `M0 0C${round(-w * 0.3)} ${round(l * 0.4)} ${round(-w * 0.62)} ${round(l * 0.7)} 0 ${round(l * 0.93)}C${round(w * 0.62)} ${round(l * 0.7)} ${round(w * 0.3)} ${round(l * 0.4)} 0 0Z`,
          base: mix(deep, "#4a0420", 0.12 + t * 0.4),
          tip: mix(light, deep, t * 0.85),
        }}
      />
    )
  })
}

function Stamens({ count, radius, color, size, seed }: { count: number; radius: number; color: string; size: number; seed: string }) {
  const random = seeded(seed)
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2
    const r = radius * (0.72 + random() * 0.42)
    const x = round(Math.cos(angle) * r)
    const y = round(Math.sin(angle) * r)
    return (
      <g key={i}>
        <path d={`M0 0L${x} ${y}`} stroke={color} strokeWidth="0.7" />
        <circle cx={x} cy={y} r={size} fill={color} />
      </g>
    )
  })
}

/** Six wide, crumpled petals around a dark heart. */
function Poppy({ id, colors: [deep, light], live = false }: FlowerProps) {
  const d = "M0 0C-34-14-66-52-52-84C-44-100-30-94-18-99C-8-103 6-96 18-100C32-102 48-98 54-82C64-52 34-14 0 0Z"
  const vein = "M0-20V-90M-6-20C-14-44-24-62-32-84M6-20C14-44 24-62 32-84"
  return (
    <>
      <Ring id={`${id}-a`} live={live} delay={350} petal={{ d, vein, count: 3, length: 100, base: mix(deep, "#4a0420", 0.45), tip: mix(light, deep, 0.35) }} />
      <Ring id={`${id}-b`} live={live} petal={{ d, vein, count: 3, length: 100, offset: 60, base: mix(deep, "#4a0420", 0.25), tip: light }} />
      <circle r="24" fill="#2a0a1e" opacity="0.55" />
      <Stamens count={38} radius={25} color="#2a0a1e" size={1.7} seed={id} />
      <circle r="11" fill="#7da35a" />
      <path d="M0-10V10M-10 0H10M-7-7L7 7M7-7L-7 7" stroke="#3c5a2c" strokeWidth="1.6" strokeLinecap="round" />
    </>
  )
}

/** Eight broad petals with a notched edge. */
function Cosmos({ id, colors: [deep, light], live = false }: FlowerProps) {
  const d = "M0 0C-14-24-34-58-31-84L-22-96-14-90-6-101 0-94 6-101 14-90 22-96 31-84C34-58 14-24 0 0Z"
  return (
    <>
      <Ring id={`${id}-a`} live={live} petal={{ d, count: 8, length: 100, base: deep, tip: light, vein: "M0-24V-90M-5-24C-9-50-13-66-16-86M5-24C9-50 13-66 16-86" }} />
      <circle r="15" fill="#e08a1c" />
      <Stamens count={26} radius={14} color="#ffd45e" size={2.1} seed={id} />
    </>
  )
}

/** Round petals, a pale ring and a nearly black middle. */
function Anemone({ id, colors: [deep, light], live = false }: FlowerProps) {
  const d = "M0 0C-24-18-42-52-34-78C-28-98-12-101 0-100C12-101 28-98 34-78C42-52 24-18 0 0Z"
  return (
    <>
      <Ring id={`${id}-a`} live={live} delay={300} petal={{ d, count: 6, length: 100, base: deep, tip: mix(light, deep, 0.4) }} />
      <Ring id={`${id}-b`} live={live} petal={{ d: d.replaceAll("100", "88").replaceAll("101", "89").replaceAll("98", "86"), count: 6, length: 88, offset: 30, base: deep, tip: light, vein: "M0-34V-80M-6-34L-14-74M6-34L14-74" }} />
      <circle r="31" fill="#fff4f8" opacity="0.92" />
      <Stamens count={34} radius={23} color="#2c1240" size={2} seed={id} />
      <circle r="11" fill="#2c1240" />
      <circle cx="-3" cy="-3" r="3" fill="#6b4a86" />
    </>
  )
}

/** Two rows of thin rays, and seeds packed in a spiral. */
function Sunflower({ id, colors: [deep, light], live = false }: FlowerProps) {
  const d = "M0-14C-9-40-10-76 0-100C10-76 9-40 0-14Z"
  return (
    <>
      <Ring id={`${id}-a`} live={live} delay={300} petal={{ d, count: 21, length: 100, base: deep, tip: mix(light, deep, 0.45) }} />
      <Ring id={`${id}-b`} live={live} petal={{ d: "M0-12C-9-36-9-68 0-90C9-68 9-36 0-12Z", count: 21, length: 90, offset: 8.6, base: deep, tip: light, vein: "M0-30V-82" }} />
      <circle r="36" fill="#4a1a24" />
      {Array.from({ length: 150 }, (_, i) => {
        const r = 2.8 * Math.sqrt(i)
        const angle = i * 2.39996
        return <circle key={i} cx={round(Math.cos(angle) * r)} cy={round(Math.sin(angle) * r)} r={round(0.8 + (i / 150) * 0.7)} fill={i < 50 ? "#8a4a2a" : "#e08a1c"} />
      })}
    </>
  )
}

const KINDS = [DahliaBloom, Poppy, Anemone, Sunflower, Cosmos]
const COLORS: [string, string][] = [
  ["#e02a1c", "#ffa27e"],
  ["#d81b60", "#ff8fbd"],
  ["#6a3fc0", "#b79bf2"],
  ["#f08a12", "#ffd95e"],
  ["#f26aa0", "#ffd9e6"],
]

/** Any flower, by number. `live` ones open when the page loads. */
export function Flower({ index, id, live, className }: { index: number; id: string; live?: boolean; className: string }) {
  const Kind = KINDS[index % KINDS.length]!
  return (
    <svg aria-hidden viewBox="-112 -112 224 224" className={`overflow-visible ${className}`}>
      <Kind id={`dahlia-${id}`} colors={COLORS[index % COLORS.length]!} live={live} />
    </svg>
  )
}

/** The big one. It turns very slowly. */
export function GiantDahlia({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="-112 -112 224 224" className={`overflow-visible ${styles.turn} ${className}`}>
      <DahliaBloom id="dahlia-giant" colors={COLORS[0]!} live />
    </svg>
  )
}

export function Leaf({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 90" className={className}>
      <path d="M0 45C40-6 130-14 200 40C140 98 46 96 0 45Z" fill="#1f6b45" />
      <path d="M0 45C60 38 130 36 200 40M46 41 74 14M88 38 120 10M130 37 156 18M52 43 84 74M96 39 130 72M138 38 162 58" fill="none" stroke="#3f9468" strokeWidth="2.5" />
    </svg>
  )
}

/** A flower bed along the bottom of the page. */
export function FlowerBed({ className }: { className: string }) {
  const random = seeded("flower bed")
  const plants: { x: number; h: number; s: number; kind: number }[] = Array.from({ length: 19 }, (_, i) => ({
    x: 20 + i * 78 + (random() - 0.5) * 40,
    h: 150 + random() * 190,
    s: 0.5 + random() * 0.42,
    kind: (i * 2 + Math.floor(random() * 2)) % 5,
  }))
  const nodes: ReactNode[] = plants.map(({ x, h, s, kind }, i) => {
    const Kind = KINDS[kind]!
    const bend = round((random() - 0.5) * 70)
    return (
      <g key={i} transform={`translate(${round(x)} 480)`}>
        <g className={i % 2 ? styles.sway : undefined} style={{ animationDelay: `${round(-random() * 8)}s` }}>
          <path d={`M0 0Q${bend} ${round(-h / 2)} 0 ${round(-h)}`} fill="none" stroke="#1f6b45" strokeWidth="7" />
          <path d={`M2 ${round(-h * 0.3)}q38-46 74-30q-26 40-74 30ZM0 ${round(-h * 0.45)}q-36-44-68-26q22 36 68 26Z`} fill="#2a8055" />
          <g transform={`translate(0 ${round(-h)}) scale(${round(s * 10) / 10}) rotate(${round(random() * 90)})`}>
            <Kind id={`dahlia-bed-${i}`} colors={COLORS[kind]!} />
          </g>
        </g>
      </g>
    )
  })
  return (
    <svg aria-hidden viewBox="0 0 1440 480" preserveAspectRatio="xMidYMax slice" className={`overflow-visible ${className}`}>
      {nodes}
    </svg>
  )
}

/** The outline used to cut photos into a flower. Reference it as `url(#dahlia-frame)`. */
export function FlowerFrame() {
  const points = Array.from({ length: 145 }, (_, i) => {
    const angle = (i / 144) * Math.PI * 2
    const r = 0.445 + 0.055 * Math.cos(angle * 9)
    return `${Math.round((0.5 + Math.sin(angle) * r) * 1000) / 1000} ${Math.round((0.5 - Math.cos(angle) * r) * 1000) / 1000}`
  })
  return (
    <svg aria-hidden className="absolute size-0">
      <clipPath id="dahlia-frame" clipPathUnits="objectBoundingBox">
        <path d={`M${points.join("L")}Z`} />
      </clipPath>
    </svg>
  )
}
