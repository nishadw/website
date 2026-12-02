import { gauss, rng } from "@/lib/hero/rng"

/* The Fokker–Planck picture: the probability density of a diffusion, drawn as
 * a stack of ridgelines, one per moment in time, earliest at the back. The
 * diffusion lives in a double well, dX = (X − X³) dt + σ dW, started at the
 * hump between the wells, so the density begins as one spike, spreads, and
 * splits into two modes. Each ridge is filled with the page colour, so nearer
 * ridges hide the ones behind.
 *
 * Densities come from simulating 6,000 particles at build time. A page-
 * coloured veil slides down (transform only) to reveal the ridges in time
 * order; timing lives in app/hero.css.
 */

const W = 1440
const H = 760
const SLICES = 24
const TOP = 440
const GAP = 14
const BINS = 240
const XMIN = -1.9
const XMAX = 1.9
const MAX_AMP = 200
const BLUE = 15

function densities() {
  const r = rng(3)
  const P = 6000
  const sigma = 0.45
  const dt = 0.02
  const xs = Array.from({ length: P }, () => 0.02 * gauss(r))
  const out: number[][] = []
  for (let s = 0; s < SLICES; s++) {
    const steps = s === 0 ? 8 : 9
    for (let k = 0; k < steps; k++)
      for (let i = 0; i < P; i++) xs[i] += (xs[i] - xs[i] ** 3) * dt + sigma * Math.sqrt(dt) * gauss(r)
    const h = new Array(BINS).fill(0)
    for (const x of xs) {
      const b = Math.floor(((x - XMIN) / (XMAX - XMIN)) * BINS)
      if (b >= 0 && b < BINS) h[b]++
    }
    // Light Gaussian smoothing, so the histogram reads as a density.
    const sm = h.map((_, i) => {
      let t = 0
      let wsum = 0
      for (let j = -14; j <= 14; j++) {
        const v = h[i + j]
        if (v === undefined) continue
        const w = Math.exp(-(j * j) / 60)
        t += w * v
        wsum += w
      }
      return t / wsum
    })
    out.push(sm)
  }
  return out
}

function ridges() {
  const d = densities()
  const peak = Math.max(...d.flat())
  return d.map((row, s) => {
    const base = TOP + s * GAP
    const pts = row.map((v, i) => {
      const x = (i / (BINS - 1)) * W
      // Square-root heights: the early spike stays tall without flattening the rest.
      const y = base - MAX_AMP * Math.sqrt(v / peak)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    return {
      line: `M${pts.join("L")}`,
      fill: `M0,${base}L${pts.join("L")}L${W},${base}Z`,
    }
  })
}

const rows = ridges()

export default function RidgeField() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="block w-full h-full" aria-hidden="true">
      <g className="hf-field hero-anim">
        {rows.map((r, i) => (
          <g key={i}>
            <path d={r.fill} className="fill-page" />
            <path
              d={r.line}
              fill="none"
              className={i === BLUE ? "stroke-ember" : "stroke-meta"}
              strokeWidth={i === BLUE ? 1.6 : 1}
              strokeOpacity={i === BLUE ? 1 : 0.55}
            />
          </g>
        ))}
      </g>
      <g className="rf-veil hero-anim">
        <rect x="-20" y="0" width={W + 40} height={H + 40} className="fill-page" />
      </g>
    </svg>
  )
}
