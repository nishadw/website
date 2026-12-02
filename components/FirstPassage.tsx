/* The home page's one moving thing: a handful of diffusions drifting toward a
 * threshold, each stopped where it first crosses, with its first-passage time
 * marked on the axis below. It is the picture behind the produce-quality paper,
 * and it reads as "noise, then an event" to anyone who has never seen one.
 *
 * Paths come from a seeded generator at build time, so the server renders the
 * same SVG every time and no JavaScript ships. A single clip sweeps left to
 * right, which is what makes every path advance at the same rate in time.
 * Timing lives in app/hero.css; under reduced motion the finished frame holds.
 */

const W = 520
const H = 300
const X0 = 24
const Y0 = 232
const THRESHOLD = 72
const FLOOR = 262
const AXIS = 286
const STEPS = 118
const DX = 4
const HIGHLIGHT = 2

function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gauss(r: () => number) {
  let u = 0
  while (!u) u = r()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r())
}

type Path = { d: string; hit: { x: number; y: number } | null }

function simulate(seed: number, n: number): Path[] {
  const r = rng(seed)
  const paths: Path[] = []
  for (let i = 0; i < n; i++) {
    let x = X0
    let y = Y0
    const mu = 0.9 + r() * 1.1
    const pts = [`${x},${y}`]
    let hit: Path["hit"] = null
    for (let k = 0; k < STEPS; k++) {
      x += DX
      y += -mu + gauss(r) * 5.5
      if (y > FLOOR) y = FLOOR - (y - FLOOR)
      if (y <= THRESHOLD) {
        // Stop on the line itself, where the event is defined.
        pts.push(`${x},${THRESHOLD}`)
        hit = { x, y: THRESHOLD }
        break
      }
      pts.push(`${x},${y.toFixed(1)}`)
    }
    paths.push({ d: `M${pts.join("L")}`, hit })
  }
  return paths
}

const paths = simulate(390, 9)
const END = X0 + STEPS * DX

export default function FirstPassage({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`block w-full h-auto ${className}`}
      role="img"
      aria-label="Nine random paths drift upward toward a threshold. Five cross it, each at a different time, and those times are marked on the axis below. Four never cross within the window."
    >
      {/* Threshold and time axis: the fixed frame. */}
      <line x1={X0} x2={END} y1={THRESHOLD} y2={THRESHOLD} className="stroke-ember" strokeWidth="1" strokeDasharray="4 4" />
      <text x={END} y={THRESHOLD - 9} textAnchor="end" className="fill-ember text-[12px] italic">
        threshold
      </text>
      <line x1={X0} x2={END} y1={AXIS} y2={AXIS} className="stroke-meta" strokeWidth="1" />
      <text x={END} y={AXIS - 7} textAnchor="end" className="fill-meta text-[12px] italic">
        time
      </text>

      <g className="fp-sweep">
        {/* Gives the group a full-width box, so the clip's percentages are the canvas's. */}
        <rect x="0" y="0" width={W} height={H} fill="none" />

        {paths.map((p, i) => (
          <path
            key={i}
            d={p.d}
            fill="none"
            strokeLinejoin="round"
            className={i === HIGHLIGHT ? "stroke-accent" : "stroke-meta"}
            strokeWidth={i === HIGHLIGHT ? 1.8 : 1}
            strokeOpacity={i === HIGHLIGHT ? 1 : 0.5}
          />
        ))}

        {paths.map((p, i) =>
          p.hit ? (
            <g key={i}>
              <line x1={p.hit.x} x2={p.hit.x} y1={THRESHOLD} y2={AXIS} className="stroke-hair" strokeWidth="1" />
              <circle cx={p.hit.x} cy={p.hit.y} r={i === HIGHLIGHT ? 4 : 3} className="fill-ember" />
              <line x1={p.hit.x} x2={p.hit.x} y1={AXIS - 5} y2={AXIS + 5} className="stroke-ember" strokeWidth="1.5" />
            </g>
          ) : null
        )}
      </g>

      {/* The present moment, moving with the sweep. */}
      <line x1="0" x2="0" y1={THRESHOLD - 22} y2={AXIS} className="fp-cursor stroke-accent" strokeWidth="1" strokeOpacity="0.5" />
    </svg>
  )
}
