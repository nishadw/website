"use client"

import { clearOfText, useCanvasLoop, type Frame } from "./useCanvasLoop"

/* G · A diffusion model at work. Sixteen hundred points start as noise spread
 * over the page and are denoised into a shape: the reverse SDE of a generative
 * diffusion model. The shape holds, then the forward process dissolves it
 * back into noise, and the next shape forms. The shapes are sample
 * distributions from the work: a spiral, two moons, a stochastic path, and a
 * five-component mixture.
 *
 * Each point's position is α(t)·target + (1 − α(t))·noise, where its noise
 * location drifts as its own Ornstein–Uhlenbeck process and α follows a
 * cosine schedule, so the cloud breathes rather than teleports.
 */

const N = 1600
const DENOISE = 4.5
const HOLD = 2.2
const NOISE = 3.2
const CYCLE = DENOISE + HOLD + NOISE

type Pt = { tx: number; ty: number; nx: number; ny: number; blue: boolean }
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
    : { cx: W * 0.7, cy: H * 0.55, s: Math.min(W * 0.26, H * 0.36) }

// One sample from shape k, in units of the box half-size.
function sample(k: number, i: number): [number, number] {
  const j = () => gauss() * 0.025
  switch (k % 4) {
    case 0: {
      // spiral
      const t = Math.sqrt(Math.random()) * 4 * Math.PI
      const r = 0.08 + (0.85 * t) / (4 * Math.PI)
      return [r * Math.cos(t) + j(), r * Math.sin(t) + j()]
    }
    case 1: {
      // two moons
      const a = Math.random() * Math.PI
      return i % 2 ? [Math.cos(a) * 0.6 - 0.3 + j(), -Math.sin(a) * 0.6 + 0.15 + j()] : [0.3 - Math.cos(a) * 0.6 + j(), Math.sin(a) * 0.6 - 0.15 + j()]
    }
    case 2: {
      // a stochastic path: a smooth random walk, sampled along its length
      const u = Math.random()
      const y = 0.35 * Math.sin(u * 7.1 + 0.4) + 0.18 * Math.sin(u * 17.3 + 2) + 0.08 * Math.sin(u * 41 + 1)
      return [u * 2 - 1 + j(), y * 1.3 + j() * 1.5]
    }
    default: {
      // a mixture of five Gaussians on a ring
      const c = i % 5
      const a = (c / 5) * 2 * Math.PI - Math.PI / 2
      return [Math.cos(a) * 0.62 + gauss() * 0.09, Math.sin(a) * 0.62 + gauss() * 0.09]
    }
  }
}

function retarget(k: number) {
  const b = box()
  pts.forEach((p, i) => {
    const [x, y] = sample(k, i)
    p.tx = b.cx + x * b.s
    p.ty = b.cy + y * b.s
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
    blue: Math.random() < 0.06,
  }))
  shape = -1
}

function step({ ctx, w, h, dt, t, rgba }: Frame) {
  const k = Math.floor(t / CYCLE)
  if (k !== shape) {
    shape = k
    retarget(k)
  }
  const c = t - k * CYCLE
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
}

export default function DenoiseField() {
  // Under reduced motion, stop on a formed shape: the middle of the first hold.
  const ref = useCanvasLoop(setup, step, Math.round((DENOISE + HOLD / 2) * 60))
  return <canvas ref={ref} className="block w-full h-full" aria-hidden="true" />
}
