import { rng } from "@/lib/hero/rng"

/* A Galton board. Balls drop through twelve rows of pegs, going left or right
 * at each with even odds, and settle into thirteen bins whose heights trace
 * the binomial: the bell curve, built one coin flip at a time.
 *
 * The balls move by SVG animateMotion along paths computed at build time, so
 * no JavaScript ships. The bins are drawn at their long-run shape. Under
 * reduced motion the balls are hidden and the board stands still.
 */

const W = 1440
const H = 760
const ROWS = 12
const CX = 1040
const TOP = 120
const DX = 44
const DY = 38
const BIN_FLOOR = 735
const BIN_MAX = 150
const BALLS = 44
const CYCLE = 13

const peg = (r: number, k: number) => ({ x: CX + (k - r / 2) * DX, y: TOP + r * DY })

// Exact binomial shape for the bins: C(12, k) / max.
const binom = (n: number, k: number) => {
  let c = 1
  for (let i = 1; i <= k; i++) c = (c * (n - i + 1)) / i
  return c
}
const binHeights = Array.from({ length: ROWS + 1 }, (_, k) => (binom(ROWS, k) / binom(ROWS, ROWS / 2)) * BIN_MAX)

function balls() {
  const r = rng(11)
  return Array.from({ length: BALLS }, (_, i) => {
    let k = 0
    const pts = [`${CX},${TOP - 50}`]
    for (let row = 0; row < ROWS; row++) {
      const p = peg(row, k)
      pts.push(`${p.x.toFixed(1)},${p.y - 10}`)
      if (r() < 0.5) k += 1
    }
    const bx = CX + (k - ROWS / 2) * DX
    pts.push(`${bx},${BIN_FLOOR - binHeights[k] - 8}`)
    return { d: `M${pts.join("L")}`, begin: (i * CYCLE) / BALLS, blue: i % 5 === 2 }
  })
}

const drops = balls()

export default function GaltonField({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMid slice" className={`block w-full h-full ${className}`} aria-hidden="true">
      {/* Pegs */}
      {Array.from({ length: ROWS }, (_, row) =>
        Array.from({ length: row + 1 }, (_, k) => {
          const p = peg(row, k)
          return <circle key={`${row}-${k}`} cx={p.x} cy={p.y} r="2.2" className="fill-meta" fillOpacity="0.5" />
        })
      )}

      {/* Bins at their long-run heights */}
      {binHeights.map((h, k) => (
        <rect
          key={k}
          x={CX + (k - ROWS / 2) * DX - 15}
          y={BIN_FLOOR - h}
          width="30"
          height={h}
          className={k === ROWS / 2 ? "fill-ember" : "fill-meta"}
          fillOpacity={k === ROWS / 2 ? 0.9 : 0.22}
        />
      ))}
      <line x1={CX - 7 * DX} x2={CX + 7 * DX} y1={BIN_FLOOR} y2={BIN_FLOOR} className="stroke-meta" strokeOpacity="0.5" />

      {/* Balls: each falls in the first fifth of its cycle, then fades. */}
      <g className="galton-balls">
        {drops.map((b, i) => (
          <circle key={i} r="5.5" className={b.blue ? "fill-ember" : "fill-ink"} opacity="0">
            <animateMotion
              path={b.d}
              dur={`${CYCLE}s`}
              begin={`${b.begin.toFixed(2)}s`}
              repeatCount="indefinite"
              keyPoints="0;1;1"
              keyTimes="0;0.2;1"
              calcMode="linear"
            />
            <animate
              attributeName="opacity"
              values="0;1;1;0;0"
              keyTimes="0;0.02;0.2;0.25;1"
              dur={`${CYCLE}s`}
              begin={`${b.begin.toFixed(2)}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}
      </g>
    </svg>
  )
}
