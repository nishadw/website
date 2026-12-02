import { rng } from "@/lib/hero/rng"

/* A game tree. It grows from a root, a ply at a time; the leaves carry random
 * payoffs; the players alternate max and min; and once the tree is drawn the
 * principal variation, the line both sides would actually play, lights up in
 * blue. Minimax, in one picture.
 *
 * Built at render from a seed, no JavaScript ships. Timing lives in
 * app/hero.css; under reduced motion the finished tree holds still.
 */

const W = 1440
const H = 760
const X0 = 640
const DX = 128
const DEPTH = 6
const Y_TOP = 90
const Y_BOT = 720

type Node = { depth: number; children: Node[]; value: number; x: number; y: number; slot?: number }

function build(): Node {
  const r = rng(29)
  let slots = 0
  const grow = (depth: number): Node => {
    const n: Node = { depth, children: [], value: 0, x: X0 + depth * DX, y: 0 }
    const width = depth === 0 ? 3 : depth < DEPTH && r() > 0.22 ? 2 : 0
    for (let i = 0; i < width; i++) n.children.push(grow(depth + 1))
    if (!n.children.length) {
      n.slot = slots++
      n.value = r()
    }
    return n
  }
  const root = grow(0)

  // Leaves spread evenly down the screen; a parent sits at its children's mean.
  const place = (n: Node) => {
    if (!n.children.length) n.y = Y_TOP + ((n.slot! + 0.5) / slots) * (Y_BOT - Y_TOP)
    else {
      n.children.forEach(place)
      n.y = n.children.reduce((s, c) => s + c.y, 0) / n.children.length
    }
  }
  place(root)

  // Minimax: even plies maximize, odd plies minimize.
  const solve = (n: Node): number => {
    if (!n.children.length) return n.value
    const vs = n.children.map(solve)
    n.value = n.depth % 2 === 0 ? Math.max(...vs) : Math.min(...vs)
    return n.value
  }
  solve(root)
  return root
}

type Edge = { d: string; depth: number; pv: boolean }

function layout() {
  const root = build()
  const edges: Edge[] = []
  const nodes: { x: number; y: number; pv: boolean; leaf: boolean }[] = []
  const walk = (n: Node, onPv: boolean) => {
    nodes.push({ x: n.x, y: n.y, pv: onPv, leaf: !n.children.length })
    // The principal variation continues through the first child that achieves the node's value.
    const best = n.children.find((c) => c.value === n.value)
    for (const c of n.children) {
      const pv = onPv && c === best
      const mx = (n.x + c.x) / 2
      edges.push({
        d: `M${n.x},${n.y.toFixed(1)}C${mx},${n.y.toFixed(1)} ${mx},${c.y.toFixed(1)} ${c.x},${c.y.toFixed(1)}`,
        depth: n.depth,
        pv,
      })
      walk(c, pv)
    }
  }
  walk(root, true)
  return { edges, nodes }
}

const { edges, nodes } = layout()

/* One cycle, no delays. CSS delays only shift the first loop, so a staggered
   draw would flash fully drawn from the second loop on. Instead each ply gets
   its own keyframes, with its start written into the percentages. Everything
   fades together at 82–92% and resets while invisible. */
const CYCLE = 14
const pct = (s: number) => `${((s / CYCLE) * 100).toFixed(2)}%`
const drawFrames = (name: string, start: number) => `@keyframes ${name}{
0%,${pct(start)}{stroke-dashoffset:1;opacity:1}
${pct(start + 0.8)},82%{stroke-dashoffset:0;opacity:1}
92%,98%{stroke-dashoffset:0;opacity:0}
99%,100%{stroke-dashoffset:1;opacity:0}}`
const nodeFrames = (name: string, start: number) => `@keyframes ${name}{
0%,${pct(start)}{opacity:0}
${pct(start + 0.5)},82%{opacity:1}
92%,100%{opacity:0}}`

const plies = Array.from({ length: DEPTH + 1 }, (_, k) => k)
const edgeStart = (k: number) => k * 0.55
const pvStart = (k: number) => 4.2 + k * 0.35
const css =
  plies
    .map(
      (k) =>
        `${drawFrames(`gt-e${k}`, edgeStart(k))}${drawFrames(`gt-p${k}`, pvStart(k))}` +
        `${nodeFrames(`gt-n${k}`, edgeStart(k) + 0.5)}${nodeFrames(`gt-q${k}`, pvStart(k) + 0.3)}` +
        `.gt-e${k}{animation:gt-e${k} ${CYCLE}s ease-out infinite both}` +
        `.gt-p${k}{animation:gt-p${k} ${CYCLE}s ease-out infinite both}` +
        `.gt-n${k}{animation:gt-n${k} ${CYCLE}s linear infinite both}` +
        `.gt-q${k}{animation:gt-q${k} ${CYCLE}s linear infinite both}`
    )
    .join("") +
  `.gt{stroke-dasharray:1}` +
  `@media (prefers-reduced-motion: reduce){.gt{animation:none!important}}`

export default function GameTreeField({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMid slice" className={`block w-full h-full ${className}`} aria-hidden="true">
      <style>{css}</style>
      {edges.map((e, i) => (
        <path key={i} d={e.d} pathLength={1} fill="none" className={`gt hero-anim gt-e${e.depth} stroke-meta`} strokeOpacity="0.45" strokeWidth="1" />
      ))}
      {edges
        .filter((e) => e.pv)
        .map((e, i) => (
          <path key={`pv${i}`} d={e.d} pathLength={1} fill="none" className={`gt hero-anim gt-p${e.depth} stroke-ember`} strokeWidth="2" />
        ))}
      {nodes.map((n, i) => {
        const ply = Math.round((n.x - X0) / DX)
        return (
          <circle
            key={i}
            cx={n.x}
            cy={n.y}
            r={n.pv ? 4.5 : n.leaf ? 2 : 3}
            className={`gt hero-anim ${n.pv ? `gt-q${Math.max(ply - 1, 0)} fill-ember` : `gt-n${Math.max(ply - 1, 0)} fill-meta`}`}
            fillOpacity={n.pv ? 1 : 0.6}
          />
        )
      })}
    </svg>
  )
}
