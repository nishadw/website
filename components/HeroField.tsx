import { gauss, rng } from "@/lib/hero/rng"

/* The home page's backdrop: a neural SDE forecast of a portfolio, the picture
 * behind the drawdown-risk paper. From today, at the left edge, thirty sample
 * paths run forward under a learned drift and diffusion. Shaded bands are the
 * 25–75% and 5–95% quantiles of three hundred more. A path that falls to the
 * drawdown limit stops there and leaves a blue mark: a first passage.
 *
 * The "learned" coefficients are small tanh and sigmoid nets of the fall from
 * today's value, shaped the way fitted ones come out: drift fades after a fall,
 * and volatility rises with it.
 *
 * Built at render from a seed, so no JavaScript ships. A page-coloured veil
 * slides off to the right (transform only) to reveal the field; timing lives
 * in app/hero.css; under reduced motion the finished frame holds.
 */

const W = 1440
const H = 760
const Y0 = 470
const LIMIT = 640
const DX = 8
const STEPS = W / DX
const N = 30
const M = 300
const BLUE = new Set([4, 13, 22, 27])

const drift = (y: number) => 0.28 + 0.22 * Math.tanh((Y0 - y) / 120)
const diffusion = (y: number) => 6 + 5.5 / (1 + Math.exp(-(y - Y0) / 40))

type Path = { d: string; hit: number | null }

function samples(seed: number): Path[] {
  const r = rng(seed)
  return Array.from({ length: N }, () => {
    let y = Y0
    const pts = [`0,${Y0}`]
    let hit: number | null = null
    for (let k = 1; k <= STEPS; k++) {
      y += -drift(y) + diffusion(y) * gauss(r)
      if (y >= LIMIT) {
        pts.push(`${k * DX},${LIMIT}`)
        hit = k * DX
        break
      }
      pts.push(`${k * DX},${y.toFixed(1)}`)
    }
    return { d: `M${pts.join("L")}`, hit }
  })
}

// Quantile bands of the value, from paths left to run past the limit.
function bands(seed: number) {
  const r = rng(seed)
  const ys = Array.from({ length: M }, () => Y0)
  const q = { q05: [] as number[], q25: [] as number[], q50: [] as number[], q75: [] as number[], q95: [] as number[] }
  for (let k = 0; k <= STEPS; k++) {
    if (k > 0) for (let i = 0; i < M; i++) ys[i] += -drift(ys[i]) + diffusion(ys[i]) * gauss(r)
    const s = [...ys].sort((a, b) => a - b)
    const at = (p: number) => s[Math.floor(p * (M - 1))]
    q.q05.push(at(0.05))
    q.q25.push(at(0.25))
    q.q50.push(at(0.5))
    q.q75.push(at(0.75))
    q.q95.push(at(0.95))
  }
  const line = (a: number[]) => a.map((y, k) => `${k * DX},${y.toFixed(1)}`)
  const band = (lo: number[], hi: number[]) => `M${line(lo).join("L")}L${line(hi).reverse().join("L")}Z`
  return { outer: band(q.q05, q.q95), inner: band(q.q25, q.q75), median: `M${line(q.q50).join("L")}` }
}

const paths = samples(17)
const fan = bands(1017)

export default function HeroField({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={`block w-full h-full ${className}`} aria-hidden="true">
      <g className="hf-field hero-anim">
        <path d={fan.outer} className="fill-meta" fillOpacity="0.07" />
        <path d={fan.inner} className="fill-meta" fillOpacity="0.09" />
        <path d={fan.median} fill="none" className="stroke-meta" strokeOpacity="0.5" strokeDasharray="6 6" />

        <line x1="0" x2={W} y1={LIMIT} y2={LIMIT} className="stroke-ember" strokeOpacity="0.55" strokeDasharray="3 7" />

        {paths.map((p, i) => (
          <path
            key={i}
            d={p.d}
            fill="none"
            strokeLinejoin="round"
            className={BLUE.has(i) ? "stroke-ember" : "stroke-meta"}
            strokeWidth={BLUE.has(i) ? 1.6 : 1}
            strokeOpacity={BLUE.has(i) ? 1 : 0.35}
          />
        ))}
        {paths.map((p, i) => (p.hit !== null ? <circle key={i} cx={p.hit} cy={LIMIT} r="5" className="fill-ember" /> : null))}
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
