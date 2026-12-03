/* The home page's backdrop: thirty-four diffusions drifting up the screen.
 * Each stops where it first meets an unseen ceiling and leaves a blue mark;
 * the rest run off the right edge. No axes, no labels. It is the picture
 * behind the produce-quality paper, abstracted to texture.
 *
 * Paths come from a seeded generator at build time, so the server renders
 * the same SVG on every request and no JavaScript ships. A page-coloured
 * panel slides off to the right to reveal them, which keeps the animation on
 * the compositor (transform and opacity only). Timing lives in app/hero.css;
 * under reduced motion the finished frame holds.
 */

const W = 1440
const H = 760
const CEILING = 150
const FLOOR = 740
const DX = 8
const STEPS = W / DX
const N = 34
// Paths drawn in the brand blue rather than grey.
const BLUE = new Set([3, 11, 19, 27])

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

type Path = { d: string; hit: number | null }

function simulate(seed: number): Path[] {
  const r = rng(seed)
  const out: Path[] = []
  for (let i = 0; i < N; i++) {
    let x = 0
    let y = 520 + r() * 200
    const mu = 0.9 + r() * 2.6
    const pts = [`${x},${y.toFixed(1)}`]
    let hit: number | null = null
    for (let k = 0; k < STEPS; k++) {
      x += DX
      y += -mu + gauss(r) * 9
      if (y > FLOOR) y = 2 * FLOOR - y
      if (y <= CEILING) {
        pts.push(`${x},${CEILING}`)
        hit = x
        break
      }
      pts.push(`${x},${y.toFixed(1)}`)
    }
    out.push({ d: `M${pts.join("L")}`, hit })
  }
  return out
}

const paths = simulate(8)

export default function HeroField({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`block w-full h-full ${className}`}
      aria-hidden="true"
    >
      <g className="hf-field hero-anim">
        {paths.map((p, i) => (
          <path
            key={i}
            d={p.d}
            fill="none"
            strokeLinejoin="round"
            className={BLUE.has(i) ? "stroke-ember" : "stroke-meta"}
            strokeWidth={BLUE.has(i) ? 1.6 : 1}
            strokeOpacity={BLUE.has(i) ? 1 : 0.32}
          />
        ))}
        {paths.map((p, i) =>
          p.hit !== null ? <circle key={i} cx={p.hit} cy={CEILING} r="5" className="fill-ember" /> : null
        )}
      </g>

      {/* The veil: page-coloured, it slides right to uncover the field. Its
          left edge carries a thin rule, the present moment. */}
      <g className="hf-veil hero-anim">
        <rect x="0" y="-20" width={W + 40} height={H + 40} className="fill-page" />
        <line x1="0" x2="0" y1="0" y2={H} className="stroke-ember" strokeWidth="1" strokeOpacity="0.6" />
      </g>
    </svg>
  )
}
