import { round, seeded } from "../utils"
import styles from "./meridian.module.css"

/** [right ascension in hours, declination in degrees, magnitude, color] */
type Star = [ra: number, dec: number, mag: number, color?: string]
type Constellation = { stars: Star[]; lines: [number, number][] }

// Real stars run from blue-white (hot) to orange (cool).
const BLUE = "#bcd4ff"
const WHITE = "#ffffff"
const YELLOW = "#ffeab8"
const ORANGE = "#ffc188"
const RED = "#ff9f7a"

/** The northern sky, from real star positions. Projects borrow these in order. */
const CONSTELLATIONS: Constellation[] = [
  // Cygnus
  { stars: [[20.69, 45.3, 1.2, BLUE], [20.37, 40.3, 2.2, YELLOW], [20.77, 34, 2.5, ORANGE], [19.75, 45.1, 2.9, BLUE], [19.51, 28, 3.1, ORANGE], [19.94, 35.1, 3.9], [21.22, 30.2, 3.2, YELLOW]], lines: [[0, 1], [1, 2], [1, 3], [1, 5], [5, 4], [2, 6]] },
  // Orion
  { stars: [[5.92, 7.4, 0.5, RED], [5.42, 6.35, 1.6, BLUE], [5.53, -0.3, 2.2, BLUE], [5.6, -1.2, 1.7, BLUE], [5.68, -1.9, 1.8, BLUE], [5.8, -9.7, 2.1, BLUE], [5.24, -8.2, 0.1, BLUE], [5.59, 9.9, 3.5]], lines: [[0, 1], [0, 4], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [5, 6], [0, 7], [1, 7]] },
  // Ursa Major, the Plough
  { stars: [[11.06, 61.75, 1.8, ORANGE], [11.03, 56.4, 2.4, WHITE], [11.9, 53.7, 2.4, WHITE], [12.26, 57, 3.3, WHITE], [12.9, 56, 1.8, WHITE], [13.4, 54.9, 2.2, WHITE], [13.79, 49.3, 1.9, BLUE]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] },
  // Leo
  { stars: [[10.14, 12, 1.4, BLUE], [10.12, 16.8, 3.5], [10.33, 19.8, 2, ORANGE], [10.28, 23.4, 3.4, YELLOW], [9.88, 26, 3.9, ORANGE], [9.76, 23.8, 3, YELLOW], [11.24, 20.5, 2.6], [11.82, 14.6, 2.1], [11.24, 15.4, 3.3]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0], [6, 8]] },
  // Cassiopeia
  { stars: [[0.15, 59.2, 2.3, YELLOW], [0.68, 56.5, 2.2, ORANGE], [0.95, 60.7, 2.2, BLUE], [1.43, 60.2, 2.7, WHITE], [1.9, 63.7, 3.4, BLUE]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  // Boötes
  { stars: [[14.26, 19.2, 0, ORANGE], [14.75, 27.1, 2.4, ORANGE], [15.26, 33.3, 3.5, YELLOW], [15.03, 40.4, 3.5, YELLOW], [14.53, 38.3, 3, WHITE], [14.53, 30.4, 3.6, ORANGE], [13.91, 18.4, 2.7, YELLOW]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]] },
  // Pegasus and Andromeda
  { stars: [[23.08, 15.2, 2.5, BLUE], [23.06, 28.1, 2.4, RED], [24.14, 29.1, 2.1, BLUE], [24.22, 15.2, 2.8, BLUE], [25.16, 35.6, 2.1, RED], [26.06, 42.3, 2.2, ORANGE], [22.69, 10.8, 3.4, BLUE], [21.74, 9.9, 2.4, ORANGE]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [0, 6], [6, 7]] },
  // Gemini
  { stars: [[7.58, 31.9, 1.6, WHITE], [7.76, 28, 1.1, ORANGE], [6.73, 25.1, 3, YELLOW], [6.38, 22.5, 2.9, RED], [6.63, 16.4, 1.9, WHITE], [7.34, 22, 3.5], [7.07, 20.6, 4, YELLOW]], lines: [[0, 1], [0, 2], [2, 3], [1, 5], [5, 6], [6, 4]] },
]

// More bright stars, for the chart only.
const FIELD: Constellation[] = [
  // Ursa Minor
  { stars: [[2.53, 89.3, 2, YELLOW], [17.54, 86.6, 4.3], [16.77, 82, 4.2], [15.73, 77.8, 4.3], [14.85, 74.2, 2.1, ORANGE], [15.35, 71.8, 3], [16.29, 75.8, 4.9]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  // Lyra
  { stars: [[18.62, 38.8, 0, BLUE], [18.75, 37.6, 4], [18.83, 33.4, 3.5, BLUE], [18.98, 32.7, 3.2, BLUE], [18.91, 36.9, 4.2, RED]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]] },
  // Aquila
  { stars: [[19.85, 8.9, 0.8, WHITE], [19.77, 10.6, 2.7, ORANGE], [19.92, 6.4, 3.7], [19.42, 3.1, 3.4], [19.09, 13.9, 3]], lines: [[1, 0], [0, 2], [0, 3], [3, 4]] },
  // Taurus
  { stars: [[4.6, 16.5, 0.9, ORANGE], [5.44, 28.6, 1.7, BLUE], [5.63, 21.1, 3, BLUE], [4.33, 15.6, 3.6], [3.79, 24.1, 2.9, BLUE]], lines: [[0, 1], [0, 2], [0, 3]] },
  // Auriga
  { stars: [[5.28, 46, 0.1, YELLOW], [5.99, 44.9, 1.9], [5.99, 37.2, 2.6], [4.95, 33.2, 2.7, ORANGE]], lines: [[0, 1], [1, 2], [2, 3], [3, 0]] },
  // Perseus
  { stars: [[3.4, 49.9, 1.8, YELLOW], [3.14, 41, 2.1, BLUE], [3.72, 47.8, 3], [3.96, 40, 2.9], [3.9, 31.9, 2.8], [3.08, 53.5, 2.9]], lines: [[5, 0], [0, 1], [0, 2], [2, 3], [3, 4]] },
]

const RADIUS = 480
const HOURS = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII"]
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

/** The pole is the center; the edge is 12 degrees below the celestial equator. */
function project([ra, dec]: Star): [number, number] {
  const angle = (ra * 15 * Math.PI) / 180
  const r = ((90 - dec) / 102) * RADIUS
  return [round(Math.cos(angle) * r), round(-Math.sin(angle) * r)]
}

const starSize = (mag: number) => round(Math.max(1.1, 5.4 - mag * 1.05))

/** A full chart of the northern sky, like a planisphere. */
export function StarChart({ className }: { className: string }) {
  const random = seeded("northern sky")
  const dust = Array.from({ length: 460 }, () => {
    // A third of the faint stars gather along the Milky Way.
    const band = random() < 0.38
    const t = random() * 2 - 1
    const angle = random() * Math.PI * 2
    const r = Math.sqrt(random()) * RADIUS
    const x = band ? t * 470 : Math.cos(angle) * r
    const y = band ? t * -170 + 150 - t * t * 90 + (random() + random() - 1) * 120 : Math.sin(angle) * r
    return { x: round(x), y: round(y), r: round(0.5 + random() ** 3 * 1.7), color: [WHITE, BLUE, YELLOW, ORANGE][Math.floor(random() ** 2 * 4)] }
  }).filter((s) => Math.hypot(s.x, s.y) < RADIUS)

  return (
    <svg aria-hidden viewBox="-600 -600 1200 1200" className={`${styles.sky} ${className}`}>
      <radialGradient id="meridian-disc">
        <stop offset="0" stopColor="#3247a8" />
        <stop offset="0.7" stopColor="#22328a" />
        <stop offset="1" stopColor="#1a2775" />
      </radialGradient>
      <radialGradient id="meridian-haze">
        <stop offset="0" stopColor="#a9b8ff" stopOpacity="0.34" />
        <stop offset="1" stopColor="#a9b8ff" stopOpacity="0" />
      </radialGradient>
      {/* The middle is kept quiet, so the name reads clearly on top. */}
      <radialGradient id="meridian-quiet">
        <stop offset="0.3" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="0.62" stopColor="#fff" />
      </radialGradient>
      <mask id="meridian-mask">
        <circle r="600" fill="url(#meridian-quiet)" />
      </mask>
      <clipPath id="meridian-clip">
        <circle r={RADIUS} />
      </clipPath>
      <g className={styles.chart}>
        <circle r={RADIUS} fill="url(#meridian-disc)" />
        <g mask="url(#meridian-mask)">
          <g clipPath="url(#meridian-clip)">
            <ellipse cx="-190" cy="160" rx="330" ry="110" transform="rotate(-20 -190 160)" fill="url(#meridian-haze)" />
            <ellipse cx="200" cy="50" rx="360" ry="95" transform="rotate(-24 200 50)" fill="url(#meridian-haze)" />
            <ellipse cx="0" cy="130" rx="460" ry="70" transform="rotate(-18 0 130)" fill="url(#meridian-haze)" />
          </g>
          <g fill="none" stroke="#8fa2f2">
            {[120, 240, 360].map((r) => (
              <circle key={r} r={r} strokeOpacity="0.4" />
            ))}
            <circle cx="0" cy="-110" r="368" strokeDasharray="2 7" strokeOpacity="0.8" strokeWidth="1.5" clipPath="url(#meridian-clip)" />
            {HOURS.map((h, i) => (
              <line key={h} x1="60" x2={RADIUS} transform={`rotate(${-i * 15})`} strokeOpacity={i % 6 === 0 ? 0.65 : 0.25} />
            ))}
            <circle r={RADIUS} strokeWidth="2" />
            <circle r={RADIUS + 52} />
            <circle r={RADIUS + 100} strokeWidth="2" />
            {/* One tick per degree, a longer one every five */}
            <circle r={RADIUS + 6} pathLength="360" strokeWidth="8" strokeDasharray="0.12 0.88" />
            <circle r={RADIUS + 9} pathLength="72" strokeWidth="15" strokeDasharray="0.05 0.95" />
          </g>
          {dust.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.color} />
          ))}
          {[...CONSTELLATIONS, ...FIELD].map(({ stars, lines }, c) => (
            <g key={c}>
              <path
                d={lines.map(([a, b]) => `M${project(stars[a]!).join(" ")}L${project(stars[b]!).join(" ")}`).join("")}
                stroke="#c6d1ff"
                strokeOpacity="0.75"
                strokeWidth="1.2"
              />
              {stars.map((s, i) => {
                const [cx, cy] = project(s)
                return <circle key={i} cx={cx} cy={cy} r={starSize(s[2])} fill={s[3] ?? WHITE} />
              })}
            </g>
          ))}
          <g fill="#c6d1ff" textAnchor="middle" fontSize="17">
            {HOURS.map((h, i) => (
              <text key={h} transform={`rotate(${90 - i * 15}) translate(0 ${-RADIUS - 28})`}>
                {h}
              </text>
            ))}
            {MONTHS.map((m, i) => (
              <text key={m} fontSize="22" fontStyle="italic" transform={`rotate(${-i * 30}) translate(0 ${-RADIUS - 69})`}>
                {m}
              </text>
            ))}
          </g>
        </g>
      </g>
    </svg>
  )
}

/** One constellation, scaled up to fill a frame. */
export function Constellation({ index, className }: { index: number; className: string }) {
  const { stars, lines } = CONSTELLATIONS[index % CONSTELLATIONS.length]!
  const midDec = stars.reduce((sum, s) => sum + s[1], 0) / stars.length
  const flat = stars.map(([ra, dec]) => [-ra * 15 * Math.cos((midDec * Math.PI) / 180), -dec] as const)
  const xs = flat.map((p) => p[0])
  const ys = flat.map((p) => p[1])
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const scale = Math.min(290 / (maxX - minX), 260 / (maxY - minY))
  const points = flat.map(([x, y]) => [round(200 + (x - (minX + maxX) / 2) * scale), round(200 + (y - (minY + maxY) / 2) * scale)] as const)
  const random = seeded(`patch ${index}`)

  return (
    <svg aria-hidden viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className={className}>
      <g fill="none" stroke="#8fa2f2" strokeOpacity="0.3">
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={200 + (index % 3) * 60 - 60} cy="-420" r={440 + i * 95} />
        ))}
        {[-2, -1, 0, 1, 2].map((i) => (
          <line key={i} x1={200 + (index % 3) * 60 - 60} y1="-420" x2={200 + (index % 3) * 60 - 60 + i * 190} y2="460" />
        ))}
      </g>
      {Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={round(random() * 400)} cy={round(random() * 400)} r={round(0.4 + random() ** 3 * 1.3)} fill="#dbe3ff" />
      ))}
      {lines.map(([a, b], i) => (
        <line
          key={i}
          x1={points[a]![0]}
          y1={points[a]![1]}
          x2={points[b]![0]}
          y2={points[b]![1]}
          pathLength="1"
          stroke="#c6d1ff"
          strokeWidth="1.3"
          className={styles.figure}
          style={{ animationDelay: `${i * 90}ms` }}
        />
      ))}
      {stars.map((s, i) => {
        const [cx, cy] = points[i]!
        const r = starSize(s[2]) * 1.35
        return (
          <g key={i} fill={s[3] ?? WHITE}>
            <circle cx={cx} cy={cy} r={round(r * 3)} opacity="0.16" />
            <circle cx={cx} cy={cy} r={round(r)} />
          </g>
        )
      })}
    </svg>
  )
}

/** A moon with part of its face lit: 0 is new, 1 is full. */
export function Moon({ lit, id, className }: { lit: number; id: string; className: string }) {
  const r = 50
  const rx = round(Math.abs(1 - 2 * lit) * r)
  return (
    <svg aria-hidden viewBox="-54 -54 108 108" className={className}>
      <clipPath id={id}>
        <path d={`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx} ${r} 0 0 ${lit > 0.5 ? 1 : 0} 0 ${-r}Z`} />
      </clipPath>
      <circle r={r} fill="#101a58" stroke="#8fa2f2" strokeOpacity="0.6" />
      <g clipPath={`url(#${id})`}>
        <circle r={r + 1} fill="#fff3d3" />
        <g fill="#e6cf9f" opacity="0.75">
          <ellipse cx="-14" cy="-20" rx="17" ry="13" />
          <ellipse cx="13" cy="-13" rx="13" ry="10" />
          <ellipse cx="24" cy="4" rx="10" ry="13" />
          <ellipse cx="-27" cy="4" rx="12" ry="19" />
          <circle cx="4" cy="33" r="4" />
          <circle cx="-9" cy="23" r="8" />
        </g>
      </g>
    </svg>
  )
}

/** A long exposure of the sky: every star leaves an arc around the pole. */
export function StarTrails({ className }: { className: string }) {
  const random = seeded("trails")
  return (
    <svg aria-hidden viewBox="-720 -760 1440 800" preserveAspectRatio="xMidYMax slice" fill="none" className={className}>
      {Array.from({ length: 130 }, (_, i) => {
        const r = 60 + i * 7.4 + random() * 6
        const start = Math.PI + random() * Math.PI
        const end = start + 0.55 + random() * 0.25
        const at = (angle: number) => `${round(Math.cos(angle) * r)} ${round(Math.sin(angle) * r)}`
        return (
          <path
            key={i}
            d={`M${at(start)}A${round(r)} ${round(r)} 0 0 1 ${at(end)}`}
            stroke={[BLUE, WHITE, YELLOW, ORANGE, RED][Math.floor(random() * 5)]}
            strokeWidth={round(0.8 + random() * 1.8)}
            strokeOpacity={round(0.3 + random() * 0.6)}
            strokeLinecap="round"
          />
        )
      })}
    </svg>
  )
}
