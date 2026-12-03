import type { CSSProperties } from "react"
import Plate from "@/components/Plate"

/* Seven plates, one per project, each a three-panel sequence.
 *
 * The panels are not a slideshow. The objects persist: a filing becomes a
 * position change becomes a ranked candidate; a photograph becomes a point on
 * a latent path becomes a tick on a time axis. Chrome that belongs to one
 * panel (axes, labels, one-off marks) cross-fades around them. A reader who
 * watches one mark can follow the whole argument, which is the point.
 *
 * Everything is inline SVG in the two palette tokens: a few kilobytes apiece,
 * sharp at any density, and held on panel one under `prefers-reduced-motion`.
 * Timing lives in app/figures.css; coordinates here are matched to it.
 */


type FigVars = Record<string, string>
const v = (x: FigVars) => x as CSSProperties

// A morph target: where the object sits in panel 2 and panel 3, as an offset
// from where it is drawn, plus the scale it takes there.
type Pose = { x?: number; y?: number; s?: number; sx?: number; sy?: number }

function morph(p2: Pose, p3: Pose, extra: FigVars = {}): CSSProperties {
  return v({
    "--p2x": `${p2.x ?? 0}px`,
    "--p2y": `${p2.y ?? 0}px`,
    "--p2sx": `${p2.sx ?? p2.s ?? 1}`,
    "--p2sy": `${p2.sy ?? p2.s ?? 1}`,
    "--p3x": `${p3.x ?? 0}px`,
    "--p3y": `${p3.y ?? 0}px`,
    "--p3sx": `${p3.sx ?? p3.s ?? 1}`,
    "--p3sy": `${p3.sy ?? p3.s ?? 1}`,
    ...extra,
  })
}

const T9 = "fill-meta text-[10px]"
const T10 = "fill-meta text-[11px]"
const T11 = "fill-ink text-[11px]"

type Num = number | string

function Arrow({
  x1,
  y1,
  x2,
  y2,
  cls = "stroke-meta",
  width = 1,
  dash,
}: {
  x1: Num
  y1: Num
  x2: Num
  y2: Num
  cls?: string
  width?: number
  dash?: string
}) {
  const [ax, ay, bx, by] = [x1, y1, x2, y2].map(Number)
  const a = Math.atan2(by - ay, bx - ax)
  const h = 5
  const p = (t: number) =>
    `${(bx - h * Math.cos(a - t)).toFixed(1)},${(by - h * Math.sin(a - t)).toFixed(1)}`
  return (
    <>
      <line x1={ax} y1={ay} x2={bx} y2={by} strokeWidth={width} strokeDasharray={dash} className={cls} />
      <polyline points={`${p(0.42)} ${bx},${by} ${p(-0.42)}`} fill="none" strokeWidth={width} className={cls} />
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════════
   1 · Neural SDEs for portfolio risk
       A portfolio's history, with its running peak and drawdown limit,
       compresses to the left of "today"; sample paths of a learned SDE fan
       out from there; the fan becomes the probability of first breaching the
       limit by each horizon.
   ═══════════════════════════════════════════════════════════════════════ */

// Portfolio value, drawn with higher value higher on the page (lower y).
const HX = Array.from({ length: 20 }, (_, i) => 30 + i * 16)
const HY = [132, 126, 129, 118, 121, 110, 114, 102, 106, 95, 98, 86, 90, 78, 72, 80, 88, 84, 96, 104]
const HIST = HX.map((x, i) => `${x},${HY[i]}`).join(" ")
// The running peak, as a step line, and the drawdown limit a fixed fall below it.
const DRAW = 50
const PEAK = HY.map((_, i) => Math.min(...HY.slice(0, i + 1)))
const step = (ys: number[]) =>
  ys.map((y, i) => (i === 0 ? `M${HX[0]},${y}` : `H${HX[i]}V${y}`)).join("") + `H${HX[HX.length - 1]}`
const PEAK_D = step(PEAK)
const LIMIT_D = step(PEAK.map((y) => y + DRAW))
const LIMIT_NOW = PEAK[PEAK.length - 1] + DRAW

// Where the history ends once it is compressed to 40% from the left.
const TODAY_X = 30 + (334 - 30) * 0.4
const TODAY_Y = HY[HY.length - 1]

// Sample paths of the learned SDE from today, stopped at the limit.
const FAN = (() => {
  let a = 41
  const r = () => {
    a = (a * 1103515245 + 12345) % 2147483648
    return a / 2147483648
  }
  const g = () => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r())
  return Array.from({ length: 7 }, () => {
    let y = TODAY_Y
    const pts = [`${TODAY_X.toFixed(1)},${y}`]
    let hit: number | null = null
    for (let x = TODAY_X + 8; x <= 334; x += 8) {
      y += -0.5 + 6.5 * g()
      if (y >= LIMIT_NOW) {
        pts.push(`${x.toFixed(1)},${LIMIT_NOW}`)
        hit = x
        break
      }
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
    }
    return { pts: pts.join(" "), hit }
  })
})()

export function FigFirstPassage() {
  return (
    <Plate
      label="Three panels. A portfolio's value over time, with its running peak and a drawdown limit a fixed fall below it. The history compresses to the left of today, and sample paths of a learned stochastic differential equation fan out, some stopping at the limit. The fan becomes a rising curve: the probability the limit is first breached by each horizon."
      carriers={
        <g className="fig-anim a-morph o-left" style={morph({ sx: 0.4 }, { sx: 0.4 })}>
          <polyline points={HIST} fill="none" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-ink" />
        </g>
      }
      scenes={[
        {
          caption: "A portfolio is marked every day. The risk that matters is a drawdown: a fall from its running peak past a set limit.",
          under: <line x1="30" y1="176" x2="334" y2="176" strokeWidth="1" className="stroke-hair" />,
          node: (
            <>
              <path d={PEAK_D} fill="none" strokeWidth="1" strokeDasharray="3 3" className="stroke-meta" />
              <path d={LIMIT_D} fill="none" strokeWidth="1.2" strokeDasharray="4 3" className="stroke-ember" />
              <text x="334" y="64" textAnchor="end" className={T9}>
                running peak
              </text>
              <text x="334" y={LIMIT_NOW + 14} textAnchor="end" className={T9}>
                drawdown limit
              </text>
              <text x="334" y="192" textAnchor="end" className={T9}>
                time
              </text>
            </>
          ),
        },
        {
          caption: "Neural networks learn the drift and diffusion of an SDE from that history. From today, the paths it implies fan out.",
          under: (
            <>
              <line x1="30" y1="176" x2="334" y2="176" strokeWidth="1" className="stroke-hair" />
              <line x1={TODAY_X} y1="40" x2={TODAY_X} y2="176" strokeWidth="1" strokeDasharray="2 3" className="stroke-meta" />
            </>
          ),
          node: (
            <>
              <line x1={TODAY_X} y1={LIMIT_NOW} x2="334" y2={LIMIT_NOW} strokeWidth="1.2" strokeDasharray="4 3" className="stroke-ember" />
              {FAN.map((f, i) => (
                <g key={i}>
                  <polyline points={f.pts} fill="none" strokeWidth="1" strokeLinejoin="round" className="stroke-meta" />
                  {f.hit !== null && <circle cx={f.hit} cy={LIMIT_NOW} r="2.6" className="fill-ember" />}
                </g>
              ))}
              <text x={TODAY_X + 5} y="48" className={T9}>
                today
              </text>
              <text x="30" y="196" className={T9}>
                dX = μθ(X) dt + σθ(X) dW
              </text>
            </>
          ),
        },
        {
          caption: "Risk is a first-passage probability: the chance the limit is first breached by each horizon, read off the learned dynamics.",
          under: (
            <>
              <line x1="30" y1="176" x2="334" y2="176" strokeWidth="1" className="stroke-hair" />
              <line x1={TODAY_X} y1="40" x2={TODAY_X} y2="176" strokeWidth="1" strokeDasharray="2 3" className="stroke-meta" />
            </>
          ),
          node: (
            <>
              <path
                d={`M${TODAY_X},175 C200,174 222,150 250,122 C276,98 304,88 334,84`}
                fill="none"
                strokeWidth="1.8"
                className="stroke-ember"
              />
              <text x={TODAY_X + 5} y="48" className={T9}>
                today
              </text>
              <text x="334" y="74" textAnchor="end" className={T9}>
                P(limit breached by h)
              </text>
              <text x="334" y="196" textAnchor="end" className={T9}>
                horizon
              </text>
            </>
          ),
        },
      ]}
    />
  )
}

/* ═══════════════════════════════════════════════════════════════════════
    4 · Norman, a point-in-time research desk
        Four public filings flow into a store that stamps each row with the
        moment it became public; on a timeline, a backtest reads only what
        sits left of its as-of cursor; the same four marks become forecasts
        on a calibration plot, logged before their outcomes.
    ═══════════════════════════════════════════════════════════════════════ */

const DOCS = ["13F", "Form 4", "8-K", "FRED"]
// Drawn at the left in panel one: 40 × 24 boxes stacked down the column.
const DOC_X = 26
const DOC_Y = (i: number) => 42 + i * 34
// Panel two: marks on the timeline. Panel three: points on the calibration plot.
const ON_LINE = [70, 128, 186, 244]
const CAL = [
  [104, 146],
  [150, 122],
  [206, 92],
  [258, 66],
]

export function FigPositioning() {
  return (
    <Plate
      label="Three panels. Four kinds of public filing flow into a point-in-time store that stamps each row with when it became public. On a timeline, each filing becomes available at the next market open, and a backtest reads only what lies before its as-of cursor. The four marks become forecasts on a calibration plot, close to the diagonal, logged before their outcomes."
      carriers={DOCS.map((d, i) => {
        const cx = DOC_X + 20
        const cy = DOC_Y(i) + 12
        return (
          <g
            key={d}
            className="fig-anim a-morph"
            style={morph(
              { x: ON_LINE[i] - cx, y: 108 - cy, s: 0.55 },
              { x: CAL[i][0] - cx, y: CAL[i][1] - cy, s: 0.22 }
            )}
          >
            <rect
              x={DOC_X}
              y={DOC_Y(i)}
              width="40"
              height="24"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
              className={i === 2 ? "fill-ember stroke-ember" : "fill-page stroke-ink"}
            />
            <text x={cx} y={cy + 3.5} textAnchor="middle" className={i === 2 ? "fill-page text-[9px]" : T9}>
              {d}
            </text>
          </g>
        )
      })}
      scenes={[
        {
          caption: "Filings, from 13Fs to macro series, land in one store, each row stamped with when it became public.",
          node: (
            <>
              {DOCS.map((_, i) => (
                <Arrow key={i} x1={DOC_X + 44} y1={DOC_Y(i) + 12} x2="146" y2={84 + i * 10} />
              ))}
              <rect x="150" y="66" width="100" height="76" fill="none" strokeWidth="1.2" className="stroke-ink" />
              {[0, 1, 2, 3, 4].map((r) => (
                <line key={r} x1="158" y1={80 + r * 12} x2="242" y2={80 + r * 12} strokeWidth="1" className="stroke-hair" />
              ))}
              <text x="200" y="58" textAnchor="middle" className={T10}>
                point-in-time store
              </text>
              <text x="200" y="156" textAnchor="middle" className={T9}>
                every row: available_at
              </text>
              <Arrow x1="254" y1="104" x2="282" y2="104" />
              <text x="288" y="90" className={T9}>
                weekly update
              </text>
              <text x="288" y="106" className={T9}>
                scores
              </text>
              <text x="288" y="122" className={T9}>
                forecasts
              </text>
            </>
          ),
        },
        {
          caption: "A filing counts from the next market open. Features read through an as-of cursor, so a backtest never sees the future.",
          under: <line x1="30" y1="150" x2="334" y2="150" strokeWidth="1" className="stroke-ink" />,
          node: (
            <>
              {ON_LINE.map((x) => (
                <g key={x}>
                  <line x1={x} y1="122" x2={x} y2="150" strokeWidth="1" strokeDasharray="2 2" className="stroke-meta" />
                  <line x1={x + 10} y1="146" x2={x + 10} y2="154" strokeWidth="1.2" className="stroke-ink" />
                </g>
              ))}
              <line x1="214" y1="44" x2="214" y2="162" strokeWidth="1.4" className="stroke-ember" />
              <text x="218" y="52" className={T10}>
                as of
              </text>
              <rect x="215" y="62" width="119" height="94" className="fill-page" fillOpacity="0.7" />
              <text x="30" y="172" className={T9}>
                filed · then available at the next open
              </text>
              <text x="334" y="172" textAnchor="end" className={T9}>
                time
              </text>
            </>
          ),
        },
        {
          caption: "Forecasts are logged before the outcome and scored once. Nothing sizes a position until it beats the S&P 500 out of sample.",
          under: (
            <>
              <line x1="80" y1="170" x2="290" y2="170" strokeWidth="1" className="stroke-ink" />
              <line x1="80" y1="40" x2="80" y2="170" strokeWidth="1" className="stroke-ink" />
              <line x1="80" y1="170" x2="290" y2="40" strokeWidth="1" strokeDasharray="4 3" className="stroke-meta" />
            </>
          ),
          node: (
            <>
              <text x="185" y="188" textAnchor="middle" className={T9}>
                stated probability
              </text>
              <text x="72" y="105" textAnchor="middle" transform="rotate(-90 72 105)" className={T9}>
                how often it happened
              </text>
              <text x="290" y="34" textAnchor="end" className={T9}>
                calibrated
              </text>
            </>
          ),
        },
      ]}
    />
  )
}

/* ═══════════════════════════════════════════════════════════════════════
   5 · Standardized difficulty labels
       Twelve problems leave their buckets, spread along a continuous
       scale, and rise onto an accuracy profile.
   ═══════════════════════════════════════════════════════════════════════ */

// Home: six easy, four medium, two hard.
const BUCKET_PTS: [number, number][] = [
  [50, 140], [70, 140], [90, 140], [50, 118], [70, 118], [90, 118],
  [154, 140], [174, 140], [154, 118], [174, 118],
  [258, 140], [278, 140],
]
const SCALE_X = Array.from({ length: 12 }, (_, i) => 44 + i * 24)
const CURVE_Y = [52, 56, 61, 68, 76, 84, 94, 104, 115, 127, 139, 152]

export function FigDifficulty() {
  return (
    <Plate
      label="Three panels. Problems sorted into three coarse difficulty buckets. The same problems spread along one continuous standardized scale estimated from attempt records. They then rise onto an accuracy profile that separates two models a single score would not."
      carriers={BUCKET_PTS.map(([x, y], i) => (
        <g
          key={i}
          className="fig-anim a-morph"
          style={morph(
            { x: SCALE_X[i] - x, y: 138 - y, s: 0.34 + i * 0.045 },
            { x: SCALE_X[i] - x, y: CURVE_Y[i] - y, s: 0.3 }
          )}
        >
          <circle cx={x} cy={y} r="7" className="fill-meta" />
        </g>
      ))}
      scenes={[
        {
          caption: "Benchmarks record difficulty in three buckets. Problems inside one bucket are not remotely alike.",
          under: (
            <>
              {[30, 134, 238].map((x) => (
                <rect key={x} x={x} y="46" width="90" height="114" strokeWidth="1.2" className="fill-page stroke-ink" />
              ))}
            </>
          ),
          node: (
            <>
              {["easy", "medium", "hard"].map((lab, b) => (
                <text key={lab} x={75 + b * 104} y="178" textAnchor="middle" className={T10}>
                  {lab}
                </text>
              ))}
              <text x="30" y="36" className={T9}>
                one label, very different problems
              </text>
            </>
          ),
        },
        {
          caption: "Item-response theory and Glicko-2 re-estimate every problem on one continuous standardized scale, from human and model attempt records.",
          under: <line x1="30" y1="156" x2="334" y2="156" strokeWidth="1" className="stroke-ink" />,
          node: (
            <>
              <path
                d="M34,56 C100,58 130,64 180,82 C230,100 270,106 332,108"
                fill="none"
                strokeWidth="1.5"
                className="stroke-ink"
              />
              <text x="38" y="48" className={T9}>
                P(solved)
              </text>
              <text x="30" y="174" className={T10}>
                easy
              </text>
              <text x="334" y="174" textAnchor="end" className={T10}>
                hard
              </text>
              <text x="30" y="198" className={T9}>
                six datasets · mathematics, programming, chess, reasoning
              </text>
            </>
          ),
        },
        {
          caption: "Accuracy against that scale is a curve, not a scalar. It shows exactly where each model stops generalizing.",
          under: (
            <>
              <line x1="30" y1="34" x2="30" y2="176" strokeWidth="1" className="stroke-hair" />
              <line x1="30" y1="176" x2="334" y2="176" strokeWidth="1" className="stroke-ink" />
            </>
          ),
          node: (
            <>
              <path
                d={`M34,52 ${SCALE_X.map((x, i) => `L${x},${CURVE_Y[i]}`).join(" ")} L334,160`}
                fill="none"
                strokeWidth="1.6"
                strokeLinejoin="round"
                className="stroke-ink"
              />
              <path
                d="M34,60 C84,68 112,92 144,122 C180,154 248,168 334,172"
                fill="none"
                strokeWidth="1.4"
                strokeDasharray="5 3"
                className="stroke-meta"
              />
              <text x="252" y="92" className={T10}>
                model A
              </text>
              <text x="62" y="112" className={T10}>
                model B
              </text>
              <line x1="144" y1="122" x2="144" y2="176" strokeWidth="1" strokeDasharray="2 3" className="stroke-meta" />
              <text x="150" y="192" className={T9}>
                B falls off here
              </text>
              <text x="20" y="104" textAnchor="middle" transform="rotate(-90 20 104)" className={T9}>
                accuracy
              </text>
              <text x="334" y="192" textAnchor="end" className={T9}>
                difficulty
              </text>
            </>
          ),
        },
      ]}
    />
  )
}

/* ═══════════════════════════════════════════════════════════════════════
   6 · Match play as a Markov decision process
       Two balls leave the same tee, land on two candidate policies, and
       settle onto the measured gain from conditioning.
   ═══════════════════════════════════════════════════════════════════════ */

export function FigMatchPlay() {
  const tee: [number, number] = [44, 180]
  return (
    <Plate
      label="Three panels. A golf hole scored by hole rather than by stroke. Two candidate policies, one blind to the opponent and one conditioned on their distribution, each with its own dispersion ellipse. The measured gain from conditioning across match states, near zero outside one narrow band."
      carriers={[
        { to2: [252, 112] as [number, number], to3: [120, 110] as [number, number], dx: 0 },
        { to2: [298, 68] as [number, number], to3: [236, 76] as [number, number], dx: 6 },
      ].map((c, i) => (
        <g
          key={i}
          className="fig-anim a-morph"
          style={morph(
            { x: c.to2[0] - tee[0] - c.dx, y: c.to2[1] - tee[1] },
            { x: c.to3[0] - tee[0] - c.dx, y: c.to3[1] - tee[1] }
          )}
        >
          <circle cx={tee[0] + c.dx} cy={tee[1]} r="3.4" strokeWidth="1.2" className={i === 0 ? "fill-ink stroke-ink" : "fill-page stroke-ink"} />
        </g>
      ))}
      scenes={[
        {
          caption: "Match play is scored by hole, not by stroke. A blow-up costs one hole, and a birdie wins exactly one.",
          under: (
            <>
              <ellipse cx="290" cy="76" rx="52" ry="36" fill="none" strokeWidth="1" strokeDasharray="4 4" className="stroke-meta" />
              <ellipse cx="178" cy="144" rx="34" ry="18" fill="none" strokeWidth="1" strokeDasharray="1.5 3" className="stroke-meta" />
            </>
          ),
          node: (
            <>
              <line x1="298" y1="66" x2="298" y2="34" strokeWidth="1.2" className="stroke-ink" />
              <path d="M298,36 L316,42 L298,48 Z" strokeWidth="1" className="fill-ink stroke-ink" />
              <circle cx="298" cy="68" r="2.4" className="fill-ink" />
              <text x="290" y="124" textAnchor="middle" className={T9}>
                green
              </text>
              <text x="178" y="148" textAnchor="middle" className={T9}>
                hazard
              </text>
              <line x1="36" y1="176" x2="52" y2="176" strokeWidth="1.4" className="stroke-ink" />
              <text x="44" y="198" textAnchor="middle" className={T9}>
                tee
              </text>
              <text x="30" y="40" className={T10}>
                a two-player turn-based stochastic game
              </text>
            </>
          ),
        },
        {
          caption: "Two policies leave the same tee: one solved blind to the opponent, one solved against their shot distribution.",
          under: (
            <>
              <ellipse cx="290" cy="76" rx="52" ry="36" fill="none" strokeWidth="1" strokeDasharray="4 4" className="stroke-meta" />
              <ellipse cx="178" cy="144" rx="34" ry="18" fill="none" strokeWidth="1" strokeDasharray="1.5 3" className="stroke-meta" />
              <line x1="44" y1="180" x2="252" y2="112" strokeWidth="1.3" className="stroke-ink" />
              <line x1="50" y1="180" x2="298" y2="68" strokeWidth="1.3" strokeDasharray="5 3" className="stroke-ink" />
            </>
          ),
          node: (
            <>
              <line x1="298" y1="66" x2="298" y2="34" strokeWidth="1.2" className="stroke-ink" />
              <path d="M298,36 L316,42 L298,48 Z" strokeWidth="1" className="fill-ink stroke-ink" />
              <ellipse cx="252" cy="112" rx="28" ry="15" fill="none" strokeWidth="1" strokeDasharray="3 3" className="stroke-ink" />
              <ellipse cx="298" cy="68" rx="28" ry="15" fill="none" strokeWidth="1" strokeDasharray="3 3" className="stroke-ink" />
              <text x="248" y="142" textAnchor="middle" className={T9}>
                opponent-blind
              </text>
              <text x="300" y="100" textAnchor="middle" className={T9}>
                conditioned
              </text>
              <text x="178" y="148" textAnchor="middle" className={T9}>
                hazard
              </text>
              <text x="30" y="40" className={T9}>
                value iteration over match state × lie × distance
              </text>
            </>
          ),
        },
        {
          caption: "Across every match state the gain is near zero. It exists in one narrow band, and opponent statistics that precise are not obtainable.",
          under: (
            <>
              <line x1="34" y1="110" x2="334" y2="110" strokeWidth="1" className="stroke-ink" />
              <line x1="34" y1="40" x2="34" y2="180" strokeWidth="1" className="stroke-hair" />
              <path
                d="M38,110 C70,108 92,112 120,110 C150,107 168,111 196,109 C212,108 220,74 236,76 C250,78 254,108 268,110 C292,113 312,108 332,110"
                fill="none"
                strokeWidth="1.6"
                strokeLinejoin="round"
                className="stroke-ink"
              />
            </>
          ),
          node: (
            <>
              <line x1="236" y1="76" x2="236" y2="110" strokeWidth="1" strokeDasharray="2 3" className="stroke-meta" />
              <text x="236" y="64" textAnchor="middle" className={T9}>
                one narrow band
              </text>
              <text x="44" y="102" className={T9}>
                no gain
              </text>
              <text x="24" y="90" textAnchor="middle" transform="rotate(-90 24 90)" className={T9}>
                gain
              </text>
              <text x="34" y="198" className={T9}>
                match state · holes remaining × margin
              </text>
            </>
          ),
        },
      ]}
    />
  )
}

/* ═══════════════════════════════════════════════════════════════════════
   7 · Implicit bias in triage
       Six recorded attributes stretch into their attributions, then two of
       them resolve into the admission gap the others cannot explain.
   ═══════════════════════════════════════════════════════════════════════ */

const ATTRS = [
  { label: "insurance", w: 112 },
  { label: "ESI", w: 92 },
  { label: "ethnicity", w: 62 },
  { label: "age", w: -46 },
  { label: "gender", w: -26 },
  { label: "language", w: 8 },
]
const CHIP_Y = [58, 82, 106, 130, 154, 178]

export function FigTriage() {
  const ZERO = 176
  const CHIP_X = 292
  return (
    <Plate
      label="Three panels. A cohort of patients sorted at triage into admitted and discharged, from six recorded attributes. The attributes stretch into Shapley attributions ranked by how much each carried the decision. Two of them resolve into the admission gap between private and federal insurance at equal severity."
      carriers={ATTRS.map((a, i) => {
        const pos = a.w > 0
        const w = Math.abs(a.w)
        const barCx = pos ? ZERO + w / 2 : ZERO - w / 2
        const barCy = 48 + i * 25
        // Panel three keeps the two that matter and retires the rest.
        const finale: Pose =
          i === 0
            ? { x: 104 - CHIP_X, y: 118 - CHIP_Y[i], sx: 64 / 16, sy: 98 / 12 }
            : i === 1
              ? { x: 232 - CHIP_X, y: 138 - CHIP_Y[i], sx: 64 / 16, sy: 58 / 12 }
              : { x: 176 - CHIP_X, y: 168 - CHIP_Y[i], s: 0.02 }
        return (
          <g
            key={a.label}
            className="fig-anim a-morph"
            style={morph({ x: barCx - CHIP_X, y: barCy - CHIP_Y[i], sx: w / 16, sy: 15 / 12 }, finale)}
          >
            <rect x={CHIP_X - 8} y={CHIP_Y[i] - 6} width="16" height="12" className={pos ? "fill-ink" : "fill-meta"} />
          </g>
        )
      })}
      scenes={[
        {
          caption: "Every arrival is sorted at the door: admitted, or sent home. Six attributes are on the record when that happens.",
          under: (
            <>
              <rect x="152" y="40" width="80" height="50" strokeWidth="1.2" className="fill-page stroke-ink" />
              <rect x="152" y="130" width="80" height="50" strokeWidth="1.2" className="fill-page stroke-ink" />
            </>
          ),
          node: (
            <>
              {Array.from({ length: 18 }, (_, i) => (
                <circle key={i} cx={34 + (i % 3) * 13} cy={58 + Math.floor(i / 3) * 18} r="4" className="fill-meta" />
              ))}
              <text x="47" y="184" textAnchor="middle" className={T10}>
                at triage
              </text>
              <Arrow x1="76" y1="98" x2="146" y2="66" />
              <Arrow x1="76" y1="118" x2="146" y2="156" />
              <text x="192" y="70" textAnchor="middle" className={T11}>
                admitted
              </text>
              <text x="192" y="160" textAnchor="middle" className={T11}>
                discharged
              </text>
              {ATTRS.map((a, i) => (
                <text key={a.label} x="280" y={CHIP_Y[i] + 4} textAnchor="end" className={T9}>
                  {a.label}
                </text>
              ))}
            </>
          ),
        },
        {
          caption: "Shapley values weigh what each attribute contributed. Insurance status carried more than the severity index itself.",
          under: <line x1={ZERO} y1="30" x2={ZERO} y2="192" strokeWidth="1" className="stroke-ink" />,
          node: (
            <>
              <text x={ZERO} y="206" textAnchor="middle" className={T9}>
                0
              </text>
              {ATTRS.map((a, i) => {
                const pos = a.w > 0
                const w = Math.abs(a.w)
                return (
                  <text
                    key={a.label}
                    x={pos ? ZERO + w + 7 : ZERO - w - 7}
                    y={52 + i * 25}
                    textAnchor={pos ? "start" : "end"}
                    className={T10}
                  >
                    {a.label}
                  </text>
                )
              })}
              <text x="26" y="206" className={T9}>
                ← discharged
              </text>
              <text x="334" y="206" textAnchor="end" className={T9}>
                admitted →
              </text>
            </>
          ),
        },
        {
          caption: "Matched on severity, admission rate still differs by insurance program. Language, against expectation, was not a barrier.",
          under: <line x1="52" y1="168" x2="316" y2="168" strokeWidth="1" className="stroke-ink" />,
          node: (
            <>
              <path d="M70,46 L70,38 L290,38 L290,46" fill="none" strokeWidth="1.2" className="stroke-ink" />
              <text x="180" y="32" textAnchor="middle" className={T10}>
                matched on Emergency Severity Index
              </text>
              <text x="104" y="184" textAnchor="middle" className={T10}>
                private plan
              </text>
              <text x="232" y="184" textAnchor="middle" className={T10}>
                federal plan
              </text>
              <line x1="140" y1="70" x2="200" y2="70" strokeWidth="1" strokeDasharray="2 3" className="stroke-meta" />
              <text x="334" y="104" textAnchor="end" className={T9}>
                a gap severity
              </text>
              <text x="334" y="116" textAnchor="end" className={T9}>
                does not explain
              </text>
              <text x="52" y="204" className={T9}>
                admission rate
              </text>
            </>
          ),
        },
      ]}
    />
  )
}
