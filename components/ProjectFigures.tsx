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
   1 · Neural SDEs for food waste reduction
       Four photographs become four points on a latent path, then four
       marks of history on a forecast axis.
   ═══════════════════════════════════════════════════════════════════════ */

// The latent path. The four visit times are nodes on it, so the observations
// land exactly on the trajectory when they move.
const VISITS = [62, 122, 182, 242]
const VISIT_Y = [147, 128, 104, 78]
const WALK =
  "34,152 46,145 58,149 62,147 74,138 86,142 98,131 110,135 122,128 134,118 146,122 158,110 170,114 182,104 194,96 206,100 218,88 230,92 242,78 254,66 266,56 272,48"
const WALK_FAINT_A =
  "34,152 50,148 66,152 82,144 98,148 114,138 130,142 146,132 162,136 178,124 194,128 210,114 226,118 242,102 258,88 274,70 288,56 296,48"
const WALK_FAINT_B =
  "34,152 52,154 70,148 88,152 106,146 124,150 142,142 160,146 178,136 196,140 214,130 232,134 250,122 268,112 286,92 304,72 318,56 324,48"
// Where the visit marks compress to once the panel becomes a forecast.
const HIST_X = [40, 56, 72, 88]

export function FigFirstPassage() {
  return (
    <Plate
      label="Three panels. Photographs of one fruit on four days, with the day it spoils unknown. The same four photographs become points on a hidden ripeness path that crosses a spoilage line, with slower paths for cooler rooms. The four then compress into history on a time axis, under a forecast of the days left."
      carriers={VISITS.map((x, i) => (
        <g
          key={x}
          className="fig-anim a-morph"
          style={morph(
            { y: VISIT_Y[i] - 96, s: 0.22 },
            { x: HIST_X[i] - x, y: 80, s: 0.18 }
          )}
        >
          <rect
            x={x - 15}
            y="82"
            width="28"
            height="28"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            className="fill-page stroke-ink"
          />
          <circle
            cx={x - 1}
            cy="96"
            r={4 + i * 2}
            fill="none"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            className="stroke-ink"
          />
        </g>
      ))}
      scenes={[
        {
          caption: "A few photos of one avocado, taken days apart. It spoils some time after the last one.",
          under: <line x1="30" y1="160" x2="334" y2="160" strokeWidth="1" className="stroke-ink" />,
          node: (
            <>
              {VISITS.map((x, i) => (
                <g key={x}>
                  <line x1={x} y1="160" x2={x} y2="167" strokeWidth="1" className="stroke-ink" />
                  <text x={x} y="182" textAnchor="middle" className={T9}>
                    t{i}
                  </text>
                </g>
              ))}
              <rect
                x="286"
                y="82"
                width="28"
                height="28"
                fill="none"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                className="stroke-meta"
              />
              <text x="300" y="102" textAnchor="middle" className="fill-meta text-[14px]">
                ?
              </text>
              <line x1="300" y1="160" x2="300" y2="167" strokeWidth="1" strokeDasharray="2 2" className="stroke-meta" />
              <path d="M242,140 L242,132 L300,132 L300,140" fill="none" strokeWidth="1.2" className="stroke-ink" />
              <text x="271" y="126" textAnchor="middle" className={T9}>
                spoils in here
              </text>
            </>
          ),
        },
        {
          caption: "Each photo is a noisy reading of ripeness. A cooler room slows the same climb toward the spoilage line.",
          under: (
            <>
              <line x1="30" y1="34" x2="30" y2="162" strokeWidth="1" className="stroke-hair" />
              <line x1="30" y1="162" x2="334" y2="162" strokeWidth="1" className="stroke-hair" />
              <polyline points={WALK_FAINT_A} fill="none" strokeWidth="1" strokeLinejoin="round" className="stroke-meta" />
              <polyline points={WALK_FAINT_B} fill="none" strokeWidth="1" strokeLinejoin="round" className="stroke-meta" />
              <polyline points={WALK} fill="none" strokeWidth="1.4" strokeLinejoin="round" className="stroke-ink" />
            </>
          ),
          node: (
            <>
              <line x1="30" y1="48" x2="334" y2="48" strokeWidth="1.2" strokeDasharray="4 3" className="stroke-ember" />
              <text x="36" y="42" className={T9}>
                spoilage line
              </text>
              <circle cx="272" cy="48" r="3.4" strokeWidth="1.2" className="fill-page stroke-ink" />
              <text x="278" y="42" className={T9}>
                spoiled
              </text>
              <text x="290" y="114" className={T9}>
                cooler
              </text>
              <text x="30" y="182" className={T9}>
                ripeness, paced by temperature (Arrhenius)
              </text>
              <text x="334" y="182" textAnchor="end" className={T9}>
                time
              </text>
            </>
          ),
        },
        {
          caption: "The forecast is a range of likely days, not a single date.",
          under: <line x1="30" y1="176" x2="334" y2="176" strokeWidth="1" className="stroke-ink" />,
          node: (
            <>
              <text x="64" y="196" textAnchor="middle" className={T9}>
                history
              </text>
              <line x1="100" y1="52" x2="100" y2="176" strokeWidth="1" strokeDasharray="2 3" className="stroke-meta" />
              <text x="105" y="60" className={T9}>
                today
              </text>
              <path
                d="M100,175 C148,172 170,150 200,130 C230,111 258,130 288,155 C308,168 322,173 334,175"
                fill="none"
                strokeWidth="1.8"
                className="stroke-ember"
              />
              <line x1="160" y1="92" x2="160" y2="176" strokeWidth="1" className="stroke-meta" />
              <line x1="268" y1="92" x2="268" y2="176" strokeWidth="1" className="stroke-meta" />
              <path d="M160,86 L160,78 L268,78 L268,86" fill="none" strokeWidth="1.2" className="stroke-ink" />
              <text x="214" y="72" textAnchor="middle" className={T10}>
                likely range
              </text>
              <path d="M205,126 L210,118 L200,118 Z" className="fill-ink" />
              <line x1="205" y1="126" x2="205" y2="176" strokeWidth="1.4" className="stroke-ink" />
              <text x="100" y="196" className={T9}>
                chance of spoiling
              </text>
              <text x="334" y="196" textAnchor="end" className={T9}>
                days ahead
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
          caption: "Item-response theory and Glicko-2 place every problem on one scale, from human and model attempts.",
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
   6 · Match play as a stochastic game
       Two balls on a green; the same two balls mark where stroke play and
       match play would aim; then they become the key to the measured gain.
       The paper studies putting, so there is no tee shot here.
   ═══════════════════════════════════════════════════════════════════════ */

// Gain from match-play over stroke-play strategy, by shot difference from -4
// to 4, in points: the mean and max columns of the paper's last table.
const GAIN_MEAN = [0, 0, 0.0015, 0.0065, 0.0027, 0.0063, 0.0084, 0.0029, 0.0003]
const GAIN_MAX = [0, 0, 0.0141, 0.0355, 0.0446, 0.0446, 0.0434, 0.0435, 0.0228]
const gainX = (i: number) => 62 + i * 32
const gainH = (v: number) => (v / 0.05) * 100

export function FigMatchPlay() {
  const HOLE: [number, number] = [250, 95]
  // Where each ball lies, where it marks an aim point, and where it keys the chart.
  const balls = [
    { at: [60, 150], aim: [276, 87.5], key: [60, 34] },
    { at: [150, 140], aim: [308, 78.2], key: [160, 34] },
  ]
  const flag = (
    <>
      <line x1={HOLE[0]} y1={HOLE[1]} x2={HOLE[0]} y2="52" strokeWidth="1.2" className="stroke-ink" />
      <path d="M250,53 L266,59 L250,65 Z" strokeWidth="1" className="fill-ink stroke-ink" />
      <ellipse cx={HOLE[0]} cy={HOLE[1]} rx="5" ry="2.6" className="fill-ink" />
    </>
  )
  const green = <ellipse cx="184" cy="116" rx="156" ry="62" fill="none" strokeWidth="1" strokeDasharray="4 4" className="stroke-meta" />
  return (
    <Plate
      label="Three panels. Two balls on a green at different distances from the hole. One putt with two aim points past the hole, the match-play aim farther than the stroke-play aim. A chart of the gain from match-play strategy at each shot difference, small on average everywhere."
      carriers={balls.map((c, i) => (
        <g
          key={i}
          className="fig-anim a-morph"
          style={morph(
            { x: c.aim[0] - c.at[0], y: c.aim[1] - c.at[1] },
            { x: c.key[0] - c.at[0], y: c.key[1] - c.at[1] }
          )}
        >
          <circle cx={c.at[0]} cy={c.at[1]} r="3.6" strokeWidth="1.2" className={i === 0 ? "fill-ink stroke-ink" : "fill-page stroke-ink"} />
        </g>
      ))}
      scenes={[
        {
          caption: "Two players on a green. Whoever is farther from the hole putts next, and the hole is worth one point.",
          under: (
            <>
              {green}
              {balls.map((c, i) => (
                <line key={i} x1={c.at[0]} y1={c.at[1]} x2={HOLE[0]} y2={HOLE[1]} strokeWidth="1" strokeDasharray="2 3" className="stroke-meta" />
              ))}
            </>
          ),
          node: (
            <>
              {flag}
              <text x="60" y="140" textAnchor="middle" className={T9}>
                player 1
              </text>
              <text x="150" y="156" textAnchor="middle" className={T9}>
                player 2
              </text>
              <text x="30" y="30" className={T10}>
                a two-player turn-based stochastic game
              </text>
              <text x="30" y="204" className={T9}>
                state: distance × distance × shot difference
              </text>
            </>
          ),
        },
        {
          caption: "Solved as a game, the best putt changes a little: a player who is behind should aim farther past the hole.",
          under: (
            <>
              {green}
              <line x1="60" y1="150" x2="308" y2="78.2" strokeWidth="1.3" strokeDasharray="5 3" className="stroke-ink" />
              <circle cx="60" cy="150" r="2" className="fill-meta" />
            </>
          ),
          node: (
            <>
              {flag}
              <text x="296" y="110" textAnchor="middle" className={T9}>
                stroke-play aim
              </text>
              <text x="308" y="54" textAnchor="middle" className={T9}>
                match-play aim
              </text>
              <text x="30" y="204" className={T9}>
                solved by strategy iteration
              </text>
            </>
          ),
        },
        {
          caption: "The gain is small on average at every shot difference. The advice stands: play your own game.",
          under: (
            <>
              <line x1="40" y1="60" x2="334" y2="60" strokeWidth="1" strokeDasharray="2 3" className="stroke-hair" />
              <line x1="40" y1="160" x2="334" y2="160" strokeWidth="1" className="stroke-ink" />
              {GAIN_MAX.map((v, i) => (
                <line key={i} x1={gainX(i)} y1="160" x2={gainX(i)} y2={160 - gainH(v)} strokeWidth="1" className="stroke-meta" />
              ))}
              {GAIN_MEAN.map((v, i) => (
                <rect key={i} x={gainX(i) - 6} y={160 - gainH(v)} width="12" height={gainH(v)} className="fill-ink" />
              ))}
            </>
          ),
          node: (
            <>
              {GAIN_MAX.map((v, i) =>
                v > 0 ? (
                  <circle key={i} cx={gainX(i)} cy={160 - gainH(v)} r="2.6" strokeWidth="1.1" className="fill-page stroke-ink" />
                ) : null
              )}
              <text x="69" y="37.5" className={T9}>
                average gain
              </text>
              <text x="169" y="37.5" className={T9}>
                best case
              </text>
              <text x="334" y="55" textAnchor="end" className={T9}>
                0.05 points
              </text>
              {GAIN_MEAN.map((_, i) => (
                <text key={i} x={gainX(i)} y="174" textAnchor="middle" className={T9}>
                  {i < 4 ? `−${4 - i}` : i - 4}
                </text>
              ))}
              <text x="190" y="194" textAnchor="middle" className={T9}>
                shot difference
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

// Mean |SHAP value| for privately insured patients, read off the paper's
// Figure 4. Sizes only: the published values carry no sign.
const ATTRS = [
  { label: "insurance", v: 0.775 },
  { label: "ESI", v: 0.18 },
  { label: "age", v: 0.07 },
  { label: "gender", v: 0.015 },
  { label: "ethnicity", v: 0.01 },
  { label: "language", v: 0.005 },
]
const CHIP_Y = [58, 82, 106, 130, 154, 178]

export function FigTriage() {
  const ZERO = 92
  const CHIP_X = 292
  const width = (v: number) => (v / 0.775) * 230
  return (
    <Plate
      label="Three panels. A cohort of patients sorted at triage into admitted and discharged, from six recorded attributes. The attributes stretch into bars ranked by how much each weighed in the model, for privately insured patients. Two of them resolve into the admission gap between private and federal insurance at equal severity."
      carriers={ATTRS.map((a, i) => {
        const w = width(a.v)
        const barCx = ZERO + w / 2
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
            <rect x={CHIP_X - 8} y={CHIP_Y[i] - 6} width="16" height="12" className="fill-ink" />
          </g>
        )
      })}
      scenes={[
        {
          caption: "Every arrival is sorted at the door: admitted, or sent home. Six attributes are on the record when that happens.",
          under: (
            <>
              <rect x="138" y="40" width="80" height="50" strokeWidth="1.2" className="fill-page stroke-ink" />
              <rect x="138" y="130" width="80" height="50" strokeWidth="1.2" className="fill-page stroke-ink" />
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
              <Arrow x1="76" y1="98" x2="132" y2="66" />
              <Arrow x1="76" y1="118" x2="132" y2="156" />
              <text x="178" y="70" textAnchor="middle" className={T11}>
                admitted
              </text>
              <text x="178" y="160" textAnchor="middle" className={T11}>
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
          caption: "For privately insured patients, insurance status weighed more in the model than the severity index itself.",
          under: <line x1={ZERO} y1="30" x2={ZERO} y2="192" strokeWidth="1" className="stroke-ink" />,
          node: (
            <>
              {ATTRS.map((a, i) => (
                <text key={a.label} x={ZERO - 7} y={52 + i * 25} textAnchor="end" className={T10}>
                  {a.label}
                </text>
              ))}
              <text x={ZERO} y="206" className={T9}>
                mean |SHAP value|, private insurance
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
              <text x="334" y="86" textAnchor="end" className={T9}>
                a gap severity
              </text>
              <text x="334" y="98" textAnchor="end" className={T9}>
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
