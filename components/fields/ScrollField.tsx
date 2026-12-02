import { periodicCurve, rng } from "@/lib/hero/rng"

/* A field of random paths that scrolls left forever, with no reset and no
 * seam: every path is periodic in the screen width (see periodicCurve), and
 * two periods are drawn side by side, so sliding one width left lands on an
 * identical frame. Only transform animates. Two characters share it:
 *
 *   "stream": independent Brownian-like walkers spread down the page.
 *   "river":  Ornstein–Uhlenbeck-like paths braided around one moving mean.
 */

const W = 1440
const H = 760
const DX = 6

type Variant = "stream" | "river"

function build(variant: Variant) {
  const r = rng(variant === "stream" ? 5 : 9)
  const n = variant === "stream" ? 26 : 30
  const mean = (x: number) =>
    variant === "river"
      ? H * 0.72 + 50 * Math.sin((2 * Math.PI * x) / W) + 28 * Math.sin((6 * Math.PI * x) / W + 1)
      : 0
  const amp = variant === "stream" ? (k: number) => 42 / k : (k: number) => (130 / Math.sqrt(36 + k * k)) * Math.exp(-k / 40)
  return Array.from({ length: n }, (_, i) => {
    const base = variant === "stream" ? 450 + (i / (n - 1)) * 260 : 0
    const f = periodicCurve(r, W, amp)
    const pts: string[] = []
    for (let x = 0; x <= 2 * W; x += DX) pts.push(`${x},${(base + mean(x) + f(x)).toFixed(1)}`)
    return `M${pts.join("L")}`
  })
}

const BLUE: Record<Variant, Set<number>> = { stream: new Set([3, 12, 21]), river: new Set([5, 16, 26]) }
const paths: Record<Variant, string[]> = { stream: build("stream"), river: build("river") }

export default function ScrollField({ variant }: { variant: Variant }) {
  const blue = BLUE[variant]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="block w-full h-full" aria-hidden="true">
      {/* Paths fade out toward the top, so a high excursion scrolling past
          never draws across the text. */}
      <defs>
        <linearGradient id={`sf-fade-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.5" stopColor="white" stopOpacity="0" />
          <stop offset="0.68" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id={`sf-mask-${variant}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <rect x="0" y="0" width={W} height={H} fill={`url(#sf-fade-${variant})`} />
        </mask>
      </defs>
      <g mask={`url(#sf-mask-${variant})`}>
      <g className={`sf-scroll hero-anim ${variant === "river" ? "sf-slow" : ""}`}>
        {paths[variant].map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            strokeLinejoin="round"
            className={blue.has(i) ? "stroke-ember" : "stroke-meta"}
            strokeWidth={blue.has(i) ? 1.6 : 1}
            strokeOpacity={blue.has(i) ? 1 : variant === "river" ? 0.34 : 0.38}
          />
        ))}
      </g>
      </g>
    </svg>
  )
}
