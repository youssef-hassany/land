import type { CSSProperties } from "react"
import { round, seeded } from "../utils"
import styles from "./horizon.module.css"

/** Everything here is drawn from seeds, so a scene looks the same on every visit. */

const W = 1440

/** Heights along a ridge, by midpoint displacement. Higher `rough` means craggier. */
function heights(seed: string, amplitude: number, rough: number, steps = 128) {
  const random = seeded(seed)
  const points = new Array<number>(steps + 1).fill(0)
  points[0] = (random() - 0.5) * amplitude
  points[steps] = (random() - 0.5) * amplitude
  let reach = amplitude
  for (let step = steps; step > 1; step /= 2) {
    for (let i = step / 2; i < steps; i += step) {
      points[i] = (points[i - step / 2]! + points[i + step / 2]!) / 2 + (random() - 0.5) * reach
    }
    reach *= rough
  }
  return points
}

type RidgeShape = { seed: string; y: number; amplitude: number; rough: number; bottom?: number }

function ridgePath({ seed, y, amplitude, rough, bottom = 1000 }: RidgeShape) {
  const points = heights(seed, amplitude, rough)
  const line = points.map((h, i) => `L${round((i / (points.length - 1)) * W)} ${round(y + h)}`).join("")
  return `M0 ${bottom}${line}L${W} ${bottom}Z`
}

/** One pine: five tiers of drooping branches. Drawn clockwise like the ridges, so the shapes merge. */
function pine(x: number, y: number, h: number) {
  const w = h * 0.19
  const left: string[] = []
  const right: string[] = []
  for (let tier = 1; tier <= 5; tier++) {
    const ty = y - h + (h * 0.92 * tier) / 5
    const tw = (w * (tier + 0.4)) / 5.4
    right.push(`L${round(x + tw)} ${round(ty)}L${round(x + tw * 0.5)} ${round(ty - h * 0.025)}`)
    left.unshift(`L${round(x - tw * 0.5)} ${round(ty - h * 0.025)}L${round(x - tw)} ${round(ty)}`)
  }
  return `M${round(x)} ${round(y - h)}${right.join("")}V${round(y)}H${round(x - w * 0.5)}${left.join("")}Z`
}

/** Pines standing along a ridge. They thin out towards the middle, to keep the view open. */
function forestPath(shape: RidgeShape, count: number, size: number) {
  const points = heights(shape.seed, shape.amplitude, shape.rough)
  const random = seeded(`${shape.seed} trees`)
  let path = ""
  for (let i = 0; i < count; i++) {
    const x = ((i + random()) / count) * W
    const edge = Math.abs(x / W - 0.5) * 2
    const ground = shape.y + points[Math.round((x / W) * (points.length - 1))]!
    path += pine(x, ground + 14, size * (0.45 + random() * 0.45 + edge * 0.6))
  }
  return path
}

type Layer = { path: string; from: string; to: string; drift: number }

function layer(shape: RidgeShape, from: string, to: string, drift: number, trees?: [count: number, size: number]): Layer {
  return { path: ridgePath(shape) + (trees ? forestPath(shape, ...trees) : ""), from, to, drift }
}

// Far to near: rose peaks in the haze, then green hills, then the forest you stand in.
const DAWN: Layer[] = [
  layer({ seed: "far peaks 3", y: 500, amplitude: 250, rough: 0.56 }, "#e8978a", "#f6c3a0", 150),
  layer({ seed: "second", y: 600, amplitude: 180, rough: 0.54 }, "#c46f7c", "#eba692", 115),
  layer({ seed: "third range", y: 655, amplitude: 150, rough: 0.48 }, "#8b5670", "#c98a88", 80),
  layer({ seed: "hills", y: 725, amplitude: 110, rough: 0.42 }, "#48605f", "#7d8a7c", 50, [70, 34]),
  layer({ seed: "wood", y: 790, amplitude: 80, rough: 0.4 }, "#27574c", "#35695a", 22, [64, 76]),
  layer({ seed: "front wood", y: 868, amplitude: 50, rough: 0.4 }, "#173f38", "#173f38", 0, [44, 150]),
]

const DUSK: Layer[] = [
  layer({ seed: "dusk far", y: 330, amplitude: 170, rough: 0.52, bottom: 470 }, "#e07f68", "#f0a276", 0),
  layer({ seed: "dusk near", y: 385, amplitude: 130, rough: 0.48, bottom: 470 }, "#a5536a", "#d37b6f", 0),
  layer({ seed: "dusk hills", y: 425, amplitude: 70, rough: 0.42, bottom: 470 }, "#5b3f5f", "#83506a", 0, [80, 32]),
  layer({ seed: "dusk shore", y: 460, amplitude: 24, rough: 0.4, bottom: 470 }, "#1d3a40", "#1d3a40", 0, [58, 78]),
]

function Layers({ layers, id, moving = false }: { layers: Layer[]; id: string; moving?: boolean }) {
  return layers.map((l, i) => (
    <g key={i} className={moving ? styles.drift : undefined} style={{ "--drift": `${l.drift}px` } as CSSProperties}>
      <linearGradient id={`${id}-${i}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={l.from} />
        <stop offset="1" stopColor={l.to} />
      </linearGradient>
      <path
        d={l.path}
        fill={`url(#${id}-${i})`}
        className={moving ? styles.ridge : undefined}
        style={{ animationDelay: `${i * 70}ms` }}
      />
    </g>
  ))
}

/** The opening view: sunrise over the ranges. */
export function Sunrise({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${W} 900`} preserveAspectRatio="xMidYMax slice" className={className}>
      <radialGradient id="horizon-glow">
        <stop offset="0" stopColor="#fff6da" stopOpacity="0.95" />
        <stop offset="0.35" stopColor="#ffe7b0" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
      </radialGradient>
      <g className={styles.drift} style={{ "--drift": "210px" } as CSSProperties}>
        <g className={styles.sun}>
          <circle cx="850" cy="400" r="380" fill="url(#horizon-glow)" />
          <circle cx="850" cy="400" r="84" fill="#fffaf0" />
        </g>
      </g>
      <Layers layers={DAWN} id="horizon-dawn" moving />
    </svg>
  )
}

/** The closing view: the sun going down behind a lake that mirrors the shore. */
export function Lake({ className }: { className: string }) {
  const random = seeded("ripples")
  return (
    <svg aria-hidden viewBox={`0 0 ${W} 900`} preserveAspectRatio="xMidYMin slice" className={className}>
      <linearGradient id="horizon-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e98e6c" />
        <stop offset="0.45" stopColor="#8d5570" />
        <stop offset="1" stopColor="#1d3a40" />
      </linearGradient>
      <radialGradient id="horizon-dusk-glow">
        <stop offset="0" stopColor="#fff0c4" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffc98a" stopOpacity="0" />
      </radialGradient>
      <circle cx="640" cy="290" r="300" fill="url(#horizon-dusk-glow)" />
      <circle cx="640" cy="290" r="66" fill="#fff3d2" />
      <Layers layers={DUSK} id="horizon-dusk" />
      <rect y="468" width={W} height="432" fill="url(#horizon-water)" />
      <g transform="translate(0 938) scale(1 -1)" opacity="0.5">
        <Layers layers={DUSK} id="horizon-mirror" />
      </g>
      <g className={styles.shimmer} fill="#ffe2ad">
        {Array.from({ length: 26 }, (_, i) => {
          const width = 150 - i * 3.4 + random() * 70
          return (
            <rect
              key={i}
              x={round(640 - width / 2 + (random() - 0.5) * 60)}
              y={round(486 + i * 12 + i * i * 0.12)}
              width={round(width)}
              height={round(2 + i * 0.12)}
              rx="2"
              opacity={round(0.85 - i * 0.028)}
            />
          )
        })}
      </g>
      <g fill="#ffd9b8" opacity="0.28">
        {Array.from({ length: 46 }, (_, i) => (
          <rect key={i} x={round(random() * W)} y={round(480 + random() * 410)} width={round(40 + random() * 160)} height="1.6" rx="1" />
        ))}
      </g>
    </svg>
  )
}

/** Rolling ground that covers the end of the section above. */
export function Hills({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${W} 160`} preserveAspectRatio="none" className={className}>
      <path d="M0 160V96C180 30 330 22 520 70S860 150 1060 88 1330 22 1440 58V160Z" fill="currentColor" />
    </svg>
  )
}

/** Contour lines, as on a hiking map. */
export function Contours({ className }: { className: string }) {
  const random = seeded("contours")
  const phases = Array.from({ length: 4 }, () => random() * Math.PI * 2)
  const rings = Array.from({ length: 15 }, (_, ring) => {
    const radius = 24 + ring * 27
    const points = Array.from({ length: 73 }, (_, i) => {
      const angle = (i / 72) * Math.PI * 2
      const wobble = phases.reduce((sum, phase, k) => sum + Math.sin(angle * (k + 2) + phase + ring * 0.09) / (k + 2), 0)
      const r = radius * (1 + wobble * 0.3)
      return `${round(450 + Math.cos(angle) * r * 1.25)} ${round(450 + Math.sin(angle) * r)}`
    })
    return `M${points.join("L")}Z`
  })
  return (
    <svg aria-hidden viewBox="0 0 900 900" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
      <path d={rings.join("")} />
    </svg>
  )
}

// Projects without a picture get a postcard: one landscape at four times of day.
const POSTCARDS = [
  { sky: ["#5aa9c4", "#d8efe2"], sun: "#fffbe8", at: [1060, 210, 60], ranges: ["#8fc0bd", "#5b9c93", "#2f7566", "#1a4d43"] },
  { sky: ["#3b2f66", "#f08a6b"], sun: "#ffdf9e", at: [430, 400, 92], ranges: ["#c0596f", "#8b3f68", "#54305a", "#2b2044"] },
  { sky: ["#0f2747", "#3f7f8f"], sun: "#f3f7ea", at: [1010, 190, 48], ranges: ["#2f6a7c", "#205064", "#15384d", "#0b2236"] },
  { sky: ["#f4b8a6", "#fdebd0"], sun: "#fffdf4", at: [620, 330, 76], ranges: ["#f3d3cc", "#c9aebb", "#8a87a5", "#4c5b7e"] },
]

export function Postcard({ index, seed, className }: { index: number; seed: string; className: string }) {
  const { sky, sun, at, ranges } = POSTCARDS[index % POSTCARDS.length]!
  const [cx, cy, r] = at as [number, number, number]
  const random = seeded(`${seed} stars`)
  const id = `horizon-postcard-${index}`
  return (
    <svg aria-hidden viewBox={`0 0 ${W} 900`} preserveAspectRatio="xMidYMid slice" className={className}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={sky[0]} />
        <stop offset="0.75" stopColor={sky[1]} />
      </linearGradient>
      <rect width={W} height="900" fill={`url(#${id})`} />
      {index % POSTCARDS.length === 2 &&
        Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={round(random() * W)} cy={round(random() * 460)} r={round(1.4 + random() * 2.2)} fill="#eaf6f2" />
        ))}
      <circle cx={cx} cy={cy} r={r * 2.4} fill={sun} opacity="0.18" />
      <circle cx={cx} cy={cy} r={r} fill={sun} />
      {ranges.map((color, i) => {
        const shape = { seed: `${seed} ${i}`, y: 470 + i * 115, amplitude: 260 - i * 55, rough: 0.52 - i * 0.04 }
        return <path key={i} fill={color} d={ridgePath(shape) + (i > 1 ? forestPath(shape, 74 - i * 12, 40 + (i - 2) * 80) : "")} />
      })}
    </svg>
  )
}
