"use client"

import { clearOfText, useCanvasLoop, type Frame } from "./useCanvasLoop"

/* H · A diffusion model drawing the work. Sixteen hundred points start as
 * noise spread over the page and are denoised, as the reverse SDE of a
 * generative diffusion model would, into a figure from one piece of the work,
 * captioned. It holds, the forward process dissolves it, and the next forms:
 *
 *   drawdown risk (neural SDEs), difficulty calibration (Easy2Hard-Bench),
 *   match play (golf), speaker identification (Amazon), triage bias
 *   (Shapley attribution), institutional positioning (13F filings).
 *
 * Each point is α(t)·target + (1 − α(t))·noise: its noise location drifts as
 * its own Ornstein–Uhlenbeck process and α follows a cosine schedule.
 */

const N = 2400
const DENOISE = 4.5
const HOLD = 3
const NOISE = 3.2
const CYCLE = DENOISE + HOLD + NOISE

type Pt = { tx: number; ty: number; nx: number; ny: number; blue: boolean }
type S = [number, number, boolean]
let pts: Pt[] = []
let W = 1
let H = 1
let shape = -1

const gauss = () => {
  let u = 0
  while (!u) u = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random())
}

// The region shapes form in: right of the text on wide screens, centred otherwise.
const box = () =>
  W < 768 || H / W > 0.75
    ? { cx: W * 0.5, cy: H * 0.5, s: Math.min(W, H) * 0.38 }
    : { cx: W * 0.7, cy: H * 0.52, s: Math.min(W * 0.25, H * 0.34) }

const SHAPES = [
  "Drawdown risk · neural SDEs",
  "Difficulty, calibrated · Easy2Hard-Bench, NeurIPS 2024",
  "Match play as a stochastic game · Computational Statistics",
  "Speaker identification · Amazon",
  "Bias in triage · Shapley attribution",
  "Institutional positioning · 13F filings",
]

// One sample from figure k, in units of the box half-size, and whether it is
// the highlighted part of the figure.
function sample(k: number, i: number): S {
  const j = () => gauss() * 0.018
  const u = Math.random()
  switch (k % SHAPES.length) {
    case 0: {
      // An equity curve rising to a peak and falling back, over a dashed
      // drawdown limit (blue) a fixed distance below the running peak.
      if (i % 5 === 0) {
        const x = Math.floor(u * 14) / 14 + 0.04 * Math.random()
        return [x * 2 - 1, 0.32 + gauss() * 0.005, true]
      }
      const x = u
      const y = -0.25 - 0.55 * x + 0.12 * Math.sin(x * 23) + 0.06 * Math.sin(x * 57) + (x > 0.7 ? (x - 0.7) * 2.4 : 0)
      return [x * 2 - 1 + j(), y + j(), false]
    }
    case 1: {
      // P(solved) falling across a continuous difficulty scale (blue), over a
      // row of problems that grow harder to the right.
      if (i % 3 === 0) {
        const c = Math.floor(u * 11)
        const r = 0.012 + c * 0.004
        const a = Math.random() * 2 * Math.PI
        return [-0.9 + c * 0.18 + Math.cos(a) * r * Math.sqrt(Math.random()) * 3, 0.55 + Math.sin(a) * r * 3 * Math.sqrt(Math.random()), false]
      }
      const x = u * 2 - 1
      return [x + j(), -0.55 + 0.7 / (1 + Math.exp(-5 * x)) + j(), true]
    }
    case 2: {
      // A green (ring), a hazard (dotted ring), and two shots from the tee:
      // opponent-blind (grey) and opponent-aware (blue).
      const m = i % 4
      if (m === 0) {
        const a = u * 2 * Math.PI
        return [0.55 + Math.cos(a) * 0.3 + j(), -0.45 + Math.sin(a) * 0.22 + j(), false]
      }
      if (m === 1) {
        const a = u * 2 * Math.PI
        return [0.05 + Math.cos(a) * 0.18 + j(), 0.15 + Math.sin(a) * 0.12 + j(), false]
      }
      const blue = m === 3
      const ex = blue ? 0.55 : 0.32
      const ey = blue ? -0.45 : -0.18
      const x = -0.9 + (ex + 0.9) * u
      const y = 0.7 + (ey - 0.7) * u - (blue ? 0.35 : 0.2) * Math.sin(Math.PI * u)
      return [x + j(), y + j(), blue]
    }
    case 3: {
      // A voice signal on the left resolving into three speaker clusters on
      // the right; the matched speaker is blue.
      if (i % 2 === 0) {
        const x = u * 1.1 - 1
        const env = Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(u * 9))
        return [x + j() * 0.5, env * 0.45 * Math.sin(u * 70) + j() * 0.5, false]
      }
      const c = i % 3
      const cx = [0.55, 0.78, 0.45][c]
      const cy = [-0.45, 0.1, 0.5][c]
      return [cx + gauss() * 0.07, cy + gauss() * 0.07, c === 0]
    }
    case 4: {
      // Shapley values for six attributes around zero; insurance, the
      // largest, in blue.
      const vals = [0.85, 0.62, 0.48, -0.32, -0.2, 0.08]
      const r = i % 6
      const v = vals[r]
      const x = Math.random() * v
      return [x * 0.9 - 0.1, -0.7 + r * 0.28 + (Math.random() - 0.5) * 0.14, r === 0]
    }
    default: {
      // Quarterly positions as a grid of filled cells; the next position to
      // open, blue.
      const c = i % 24
      const col = c % 6
      const row = Math.floor(c / 6)
      const fill = [1, 0.4, 0.8, 0, 1, 0.6, 0.3, 1, 0.5, 0.9, 0.2, 0.7, 1, 0.1, 0.6, 1, 0.4, 0.8, 0.5, 1, 0.3, 0, 0.9, 1][c]
      if (Math.random() > 0.25 + 0.75 * fill) return [-0.85 + col * 0.32 + 0.14, -0.6 + row * 0.38 + 0.15, false]
      return [-0.85 + col * 0.32 + Math.random() * 0.26, -0.6 + row * 0.38 + Math.random() * 0.28, c === 19]
    }
  }
}

function retarget(k: number) {
  const b = box()
  pts.forEach((p, i) => {
    const [x, y, blue] = sample(k, i)
    p.tx = b.cx + x * b.s
    p.ty = b.cy + y * b.s
    p.blue = blue
  })
}

function setup({ w, h }: { w: number; h: number }) {
  W = w
  H = h
  pts = Array.from({ length: N }, () => ({
    tx: 0,
    ty: 0,
    nx: Math.random() * w,
    ny: Math.random() * h,
    blue: false,
  }))
  shape = -1
  font = getComputedStyle(document.body).fontFamily
  const f = new URLSearchParams(window.location.search).get("figure")
  frozen = f === null ? null : Number(f)
}

// For review on /lab: ?figure=k holds figure k fully formed.
let frozen: number | null = null

function step({ ctx, w, h, dt, t, rgba }: Frame) {
  const k = frozen ?? Math.floor(t / CYCLE)
  if (k !== shape) {
    shape = k
    retarget(k)
  }
  const c = frozen !== null ? DENOISE + 0.1 : t - k * CYCLE
  // α: 0 is pure noise, 1 is the data. Cosine schedule in, hold, cosine out.
  const alpha =
    c < DENOISE ? 0.5 - 0.5 * Math.cos((Math.PI * c) / DENOISE) : c < DENOISE + HOLD ? 1 : 0.5 + 0.5 * Math.cos((Math.PI * (c - DENOISE - HOLD)) / NOISE)

  ctx.fillStyle = rgba("page", 1)
  ctx.fillRect(0, 0, w, h)
  const theta = 0.25
  const sigma = Math.min(w, h) * 0.22
  for (const p of pts) {
    // Each point's noise location is its own OU process around the page centre.
    p.nx += theta * (w / 2 - p.nx) * dt + sigma * Math.sqrt(dt) * gauss()
    p.ny += theta * (h / 2 - p.ny) * dt + sigma * Math.sqrt(dt) * gauss() * 0.8
    const x = alpha * p.tx + (1 - alpha) * p.nx
    const y = alpha * p.ty + (1 - alpha) * p.ny
    const a = clearOfText(x, y, w, h) * (p.blue ? 1 : 0.6)
    ctx.fillStyle = p.blue ? rgba("ember", a) : rgba("meta", a)
    ctx.fillRect(x - 1, y - 1, p.blue ? 2.4 : 1.8, p.blue ? 2.4 : 1.8)
  }

  // The caption, under the figure, fading with it.
  const b = box()
  ctx.font = `14px ${font}`
  ctx.textAlign = "center"
  ctx.fillStyle = rgba("meta", Math.max(0, (alpha - 0.6) / 0.4))
  ctx.fillText(SHAPES[k % SHAPES.length], b.cx, b.cy + b.s * 1.08)
}

let font = "sans-serif"

export default function WorkDenoiseField() {
  // Under reduced motion, stop on a formed shape: the middle of the first hold.
  const ref = useCanvasLoop(setup, step, Math.round((DENOISE + HOLD / 2) * 60))
  return <canvas ref={ref} className="block w-full h-full" aria-hidden="true" />
}
