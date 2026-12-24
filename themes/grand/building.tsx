import { round, seeded } from "../utils"
import styles from "./grand.module.css"

const WALL = "#f5adb8"
const SHADE = "#e78d9d"
const TRIM = "#fff1e6"
const RED = "#b3264a"
const DARK = "#6b1230"
const GOLD = "#e5a93d"
const GLASS = "#8fc3cc"
const LIT = "#ffdc85"

function Window({ x, y, w = 44, h = 80, arched = false, lit = 0, balcony = false }: { x: number; y: number; w?: number; h?: number; arched?: boolean; lit?: number; balcony?: boolean }) {
  const r = arched ? w / 2 : 3
  const shape = `M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`
  const mid = x + w / 2
  return (
    <g>
      <path d={shape} fill={DARK} stroke={TRIM} strokeWidth="9" />
      <path d={shape} fill={GLASS} />
      {lit > 0 && <path d={shape} fill={LIT} className={styles.light} style={{ animationDelay: `${-lit}s` }} />}
      {/* Curtains, then glazing bars */}
      <path
        d={`M${x} ${y + r}Q${x + w * 0.32} ${y + h * 0.4} ${x} ${y + h * 0.82}ZM${x + w} ${y + r}Q${x + w * 0.68} ${y + h * 0.4} ${x + w} ${y + h * 0.82}Z`}
        fill={TRIM}
        opacity="0.9"
      />
      <path d={`M${mid} ${y}V${y + h}M${x} ${y + h * 0.42}H${x + w}`} stroke={TRIM} strokeWidth="3" />
      <rect x={x - 9} y={y + h} width={w + 18} height="7" fill={TRIM} />
      {balcony && (
        <g stroke={DARK} strokeWidth="2.5" fill="none">
          <path d={`M${x - 14} ${y + h - 26}H${x + w + 14}M${x - 14} ${y + h}H${x + w + 14}`} strokeWidth="4" />
          <path d={Array.from({ length: 9 }, (_, i) => `M${round(x - 13 + (i * (w + 26)) / 8)} ${y + h - 26}V${y + h}`).join("")} />
        </g>
      )}
    </g>
  )
}

function Palm({ x, y, h, flip = false }: { x: number; y: number; h: number; flip?: boolean }) {
  const fronds = [-168, -142, -112, -84, -56, -28, -4, 18, 198]
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d={`M-9 0Q6 ${-h * 0.5} 22 ${-h}L31 ${-h}Q20 ${-h * 0.5} 11 0Z`} fill="#8a4a3c" />
      <path d={Array.from({ length: 12 }, (_, i) => `M${round(-7 + i * 2.6)} ${round(-h * (i / 12) - 8)}h${round(18 - i * 0.7)}`).join("")} stroke="#6b3328" strokeWidth="3" />
      <g transform={`translate(27 ${-h})`}>
        <g className={styles.frond}>
          {fronds.map((angle, i) => (
            <path
              key={angle}
              transform={`rotate(${angle})`}
              d="M0 0Q50-34 118 12L104 8 101 20 88 5 82 18 70 0 62 13 52-3 42 10 34-3 22 6Z"
              fill={i % 2 ? "#1c6e63" : "#2b8a78"}
            />
          ))}
          <circle cx="-5" cy="8" r="8" fill={GOLD} />
          <circle cx="8" cy="10" r="8" fill="#c98a28" />
        </g>
      </g>
    </g>
  )
}

/** The hotel's front. Symmetrical, so small screens can crop it to the middle. */
export function Facade({ className }: { className: string }) {
  const random = seeded("who is home")
  const lit = () => (random() < 0.6 ? 1 + random() * 13 : 0)
  const wings = [1, -1].map((side) => ({ side, columns: [0, 1, 2, 3, 4].map((c) => 720 + side * (352 + c * 88) - 22) }))

  return (
    <svg aria-hidden viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice" className={className}>
      {/* Wings */}
      <rect x="-20" y="130" width="1480" height="470" fill={WALL} />
      <rect x="-20" y="118" width="1480" height="16" fill={TRIM} />
      <rect x="-20" y="134" width="1480" height="10" fill={SHADE} />
      <path d={Array.from({ length: 75 }, (_, i) => `M${i * 20 - 8} 118v-22h8v22z`).join("")} fill={TRIM} />
      <rect x="-20" y="90" width="1480" height="7" fill={TRIM} />
      {[288, 424].map((y) => (
        <rect key={y} x="-20" y={y} width="1480" height="7" fill={TRIM} opacity="0.75" />
      ))}
      {wings.map(({ side, columns }) =>
        columns.map((x, c) => (
          <g key={`${side}${c}`}>
            <Window x={x} y={180} lit={lit()} />
            <Window x={x} y={318} lit={lit()} balcony={c % 2 === 0} />
            <path d={`M${x - 14} 600V500a36 36 0 0 1 72 0V600Z`} fill={SHADE} stroke={TRIM} strokeWidth="8" />
            <path d={`M${x - 14} 600V500a36 36 0 0 1 72 0V600Z`} fill={LIT} />
            <path d={`M${x - 14} 502H${x + 58}M${x + 22} 464V600M${x - 14} 552H${x + 58}`} stroke={TRIM} strokeWidth="4" />
          </g>
        )),
      )}

      {/* The stepped middle */}
      <path d="M404 600V84H444V52H500V24H940V52H996V84H1036V600Z" fill="#f9bfc6" />
      <path d="M396 90V76H436V44H492V16H948V44H1004V76H1044V90H996V58H940V30H500V58H444V90Z" fill={TRIM} />
      <path d="M404 90h14V600h-14zM1022 90h14V600h-14z" fill={SHADE} />
      {[486, 936].map((x) => (
        <g key={x}>
          <rect x={x} y="74" width="18" height="360" fill={TRIM} />
          <rect x={x - 6} y="74" width="30" height="12" fill={GOLD} />
          <rect x={x - 6} y="422" width="30" height="12" fill={GOLD} />
        </g>
      ))}
      {/* A sunburst over the middle window */}
      <g stroke={GOLD} strokeWidth="5">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1="720" y1="150" x2={round(720 + Math.cos((i / 12) * Math.PI) * 92)} y2={round(150 - Math.sin((i / 12) * Math.PI) * 92)} />
        ))}
      </g>
      <Window x={682} y={98} w={76} h={136} arched lit={5} balcony />
      {[546, 818].map((x) => (
        <Window key={x} x={x} y={122} w={76} h={112} arched lit={lit()} balcony />
      ))}
      {[546, 682, 818].map((x) => (
        <Window key={x} x={x} y={288} w={76} h={112} lit={lit()} balcony />
      ))}

      {/* Entrance */}
      <rect x="560" y="440" width="320" height="160" fill={DARK} />
      <rect x="640" y="462" width="160" height="138" rx="4" fill={LIT} />
      <path d="M720 462V600M680 462V600M760 462V600M640 512H800" stroke={RED} strokeWidth="6" />
      <circle cx="734" cy="545" r="4" fill={GOLD} />
      <circle cx="706" cy="545" r="4" fill={GOLD} />
      {[586, 824].map((x) => (
        <g key={x}>
          <rect x={x} y="478" width="30" height="82" fill={LIT} />
          <path d={`M${x} 505h30M${x} 532h30M${x + 15} 478v82`} stroke={RED} strokeWidth="3" />
        </g>
      ))}
      {/* Striped awning */}
      {Array.from({ length: 12 }, (_, i) => {
        const x1 = 560 + (i * 320) / 12
        const x2 = 530 + (i * 380) / 12
        return (
          <path
            key={i}
            d={`M${round(x1)} 424H${round(x1 + 320 / 12)}L${round(x2 + 380 / 12)} 468a${round(190 / 12)} 13 0 0 1 ${round(-380 / 12)} 0Z`}
            fill={i % 2 ? TRIM : RED}
          />
        )
      })}
      <rect x="554" y="418" width="332" height="9" fill={GOLD} />

      {/* Steps, a red carpet and the street */}
      <rect x="-20" y="598" width="1480" height="42" fill="#f3d3c0" />
      <rect x="590" y="594" width="260" height="14" fill={TRIM} />
      <rect x="566" y="608" width="308" height="14" fill="#fbe2d3" />
      <path d="M672 594H768L790 640H650Z" fill={RED} />
      {[514, 926, 372, 1068].map((x, i) => (
        <g key={x} transform={`translate(${x} 600)`}>
          <path d="M-17-30H17L12 12H-12Z" fill={i < 2 ? GOLD : TRIM} />
          <rect x="-3" y="-62" width="6" height="34" fill="#6b3328" />
          <circle cy="-48" r="21" fill="#1c6e63" />
          <circle cy="-80" r="15" fill="#2b8a78" />
          <circle cy="-102" r="9" fill="#1c6e63" />
        </g>
      ))}
      <Palm x={250} y={628} h={330} />
      <Palm x={1190} y={628} h={330} flip />
      <Palm x={90} y={636} h={250} flip />
      <Palm x={1350} y={636} h={250} />
    </svg>
  )
}

export function Flag({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 90 170" className={className}>
      <rect x="8" y="6" width="5" height="164" fill={DARK} />
      <circle cx="10.5" cy="6" r="6" fill={GOLD} />
      <g className={styles.flag}>
        <path d="M13 14H82L66 37L82 60H13Z" fill={RED} />
        <path d="M13 30H71L66 37L71 44H13Z" fill={TRIM} />
      </g>
    </svg>
  )
}

export function Cloud({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 300 90" className={className} fill="#fff8f2">
      <path d="M20 90a22 22 0 0 1 14-41 38 38 0 0 1 66-19 52 52 0 0 1 94 8 32 32 0 0 1 52 16 20 20 0 0 1 32 36Z" />
    </svg>
  )
}

/** Views through the windows, for products without a picture. */
export function View({ index, className }: { index: number; className: string }) {
  const views = [
    // The sea, with a sailing boat
    <>
      <rect width="300" height="420" fill="#a9dbe0" />
      <circle cx="205" cy="120" r="38" fill="#fff3cf" />
      <path d="M0 236H300V420H0Z" fill="#2b8a9a" />
      <path d="M0 236H300V262H0Z" fill="#5bb0b8" />
      <path d="M118 226 118 128 58 226ZM126 226 126 108 184 226Z" fill={TRIM} />
      <path d="M46 234H198L180 262H66Z" fill={RED} />
      <path d="M20 300h60M130 322h90M40 356h110M200 372h70M210 292h50" stroke="#bfe6e4" strokeWidth="5" strokeLinecap="round" />
    </>,
    // Night over the town
    <>
      <rect width="300" height="420" fill="#2a2f6b" />
      <circle cx="96" cy="118" r="42" fill="#fff3cf" />
      <circle cx="114" cy="106" r="38" fill="#2a2f6b" />
      <path d="M190 70l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM236 150l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM44 210l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={LIT} />
      <path d="M0 420V290H50V250a26 26 0 0 1 52 0V310H140V230H200V300H226V266L254 236 282 266V300H300V420Z" fill="#7d3a78" />
      <path d="M0 420V346H66V320H128V360H178V326H250V350H300V420Z" fill="#4d2362" />
      <path d="M156 252h12v18h-12zM176 252h12v18h-12zM156 284h12v18h-12zM70 256h12v20h-12zM84 336h12v14h-12zM200 342h12v14h-12zM224 342h12v14h-12zM20 362h12v14h-12z" fill={LIT} />
    </>,
    // A table under a lamp
    <>
      <rect width="300" height="420" fill="#c93f5a" />
      <path d={Array.from({ length: 10 }, (_, i) => `M${i * 30} 0h15v420h-15z`).join("")} fill="#b3264a" />
      <path d="M150 0V96" stroke={GOLD} strokeWidth="5" />
      <path d="M92 156a58 60 0 0 1 116 0Z" fill={GOLD} />
      <path d="M92 156H208L262 330H38Z" fill={LIT} opacity="0.3" />
      <ellipse cx="150" cy="330" rx="120" ry="22" fill={TRIM} />
      <path d="M30 330C40 380 34 400 28 420H272C266 400 260 380 270 330Z" fill="#f8dfd2" />
      <path d="M96 240h40l-6 34a14 14 0 0 1-28 0zM114 286h4v34h-4zM102 318h28v6h-28z" fill="#fff8f2" />
      <path d="M100 254h32l-3 19a13 13 0 0 1-26 0z" fill="#f2b04a" />
      <path d="M176 322a30 30 0 0 1 60 0Z" fill="#e7e2ea" />
      <circle cx="206" cy="288" r="6" fill={GOLD} />
    </>,
    // The pool from above
    <>
      <rect width="300" height="420" fill="#f9d9b8" />
      <path d="M40 420V170a70 70 0 0 1 140 0V420Z" fill="#fff8f2" />
      <path d="M52 420V172a58 58 0 0 1 116 0V420Z" fill="#4fb8bf" />
      <path d="M70 190q14-12 28 0t28 0 26 0M66 250q14-12 28 0t28 0 28 0M66 310q14-12 28 0t28 0 28 0M66 370q14-12 28 0t28 0 28 0" fill="none" stroke="#c9efec" strokeWidth="5" />
      <circle cx="112" cy="280" r="26" fill="none" stroke={RED} strokeWidth="13" />
      <circle cx="112" cy="280" r="26" fill="none" stroke={TRIM} strokeWidth="13" strokeDasharray="20.4 20.4" />
      {[110, 300].map((y, k) => (
        <g key={y} transform={`translate(238 ${y})`}>
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 36})`} d="M0 0L50-16A53 53 0 0 1 50 16Z" fill={i % 2 ? TRIM : k ? "#1c6e63" : RED} />
          ))}
          <circle r="5" fill={GOLD} />
        </g>
      ))}
    </>,
  ]
  return (
    <svg aria-hidden viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" className={className}>
      {views[index % views.length]}
    </svg>
  )
}

export function Key({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 120" className={className}>
      <circle cx="30" cy="5" r="5" fill={TRIM} />
      <g fill="none" stroke={GOLD} strokeWidth="7">
        <circle cx="30" cy="28" r="16" />
        <path d="M30 44V108M30 92H46M30 106H42" />
      </g>
    </svg>
  )
}

/** The dial above an old lift, with one stop for every milestone. */
export function LiftDial({ stops, className }: { stops: string[]; className: string }) {
  const labels = stops.length <= 9 && stops.every((s) => s.length <= 6)
  const angle = (i: number) => (stops.length === 1 ? 90 : 20 + (i / (stops.length - 1)) * 140)
  const at = (deg: number, r: number) => [round(300 - Math.cos((deg * Math.PI) / 180) * r), round(300 - Math.sin((deg * Math.PI) / 180) * r)] as const
  const last = angle(stops.length - 1)
  return (
    <svg aria-hidden viewBox="0 0 600 330" className={className}>
      <path d="M10 320V300a290 290 0 0 1 580 0V320Z" fill={GOLD} />
      <path d="M28 312V300a272 272 0 0 1 544 0V312Z" fill={DARK} />
      <path d="M44 312V300a256 256 0 0 1 512 0V312Z" fill={TRIM} />
      <g stroke={SHADE} strokeWidth="4">
        {Array.from({ length: 19 }, (_, i) => {
          const [x, y] = at(i * 10, 150)
          return <line key={i} x1="300" y1="300" x2={x} y2={y} />
        })}
      </g>
      {stops.map((stop, i) => {
        const [x, y] = at(angle(i), 213)
        const [dx, dy] = at(angle(i), 160)
        return (
          <g key={i}>
            <circle cx={dx} cy={dy} r="6" fill={RED} />
            {labels && (
              <text x={x} y={y + 9} textAnchor="middle" fontSize="26" fill={DARK} className="font-[family-name:var(--font-grand)]">
                {stop}
              </text>
            )}
          </g>
        )
      })}
      <g transform="translate(300 300)">
        <g className={styles.needle} style={{ rotate: `${last - 90}deg` }}>
          <path d="M-9 0L0-140 9 0Z" fill={RED} />
          <path d="M-16-106L0-150 16-106 0-116Z" fill={RED} />
        </g>
        <path d="M-52 12a52 52 0 0 1 104 0Z" fill={GOLD} />
        <circle r="14" fill={DARK} />
      </g>
    </svg>
  )
}

export function Bell({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 240 170" className={className}>
      <rect x="112" y="8" width="16" height="30" fill="#c98a28" />
      <rect x="98" y="2" width="44" height="14" rx="7" fill={GOLD} />
      <path d="M24 128a96 96 0 0 1 192 0Z" fill={GOLD} />
      <path d="M52 116a70 70 0 0 1 46-58" fill="none" stroke="#ffe9b5" strokeWidth="10" strokeLinecap="round" />
      <rect x="10" y="126" width="220" height="16" rx="8" fill="#c98a28" />
      <rect x="0" y="142" width="240" height="28" rx="6" fill={RED} />
    </svg>
  )
}
