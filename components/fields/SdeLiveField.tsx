"use client"

import { clearOfText, useCanvasLoop, type Frame } from "./useCanvasLoop"

/* The home page field: the drawdown paper, running. Portfolio paths launch from "today" at the
 * left edge, one every 0.7 s, and run forward under a learned drift and
 * diffusion:
 *   dV = μθ(V) dt + σθ(V) dW,   μθ(v) = 0.04 + 0.06·tanh v,
 *                               σθ(v) = 0.3 + 0.3 / (1 + e^{5(v + 0.2)})
 * (drift fades and volatility rises after a fall, the shape fitted networks
 * take). A path that first reaches the drawdown limit stops with a blue mark,
 * and the first-passage density, the quantity the paper forecasts, builds up
 * as bars hanging under the limit. About three paths in ten breach.
 *
 * Trails live on their own layer and fade out slowly; the limit, the density
 * and the labels are redrawn crisp every frame. It never resets.
 */

const SECONDS = 9 // to cross the page
const SPAWN = 0.7
const BIN = 22

const mu = (v: number) => 0.04 + 0.06 * Math.tanh(v)
const sigma = (v: number) => 0.3 + 0.3 / (1 + Math.exp(5 * (v + 0.2)))
const gauss = () => {
  let u = 0
  while (!u) u = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random())
}

type Path = { v: number; t: number; x: number; y: number; blue: boolean; done: boolean }
let paths: Path[] = []
let trails: HTMLCanvasElement | null = null
let tctx: CanvasRenderingContext2D | null = null
let bins: number[] = []
let marks: { x: number; blue: boolean; age: number }[] = []
let clock = 0
let spawned = 0
let font = "sans-serif"
let G = { x0: 0, y0: 0, limit: 0, scale: 0, w: 0, h: 0, dpr: 1 }

function geometry(w: number, h: number) {
  const narrow = w < 768 || h / w > 0.75
  const y0 = narrow ? h * 0.42 : h * 0.66
  const limit = narrow ? h * 0.78 : h * 0.86
  return { x0: w * 0.03, y0, limit, scale: limit - y0, w, h, dpr: Math.min(window.devicePixelRatio || 1, 2) }
}

function setup({ w, h }: { w: number; h: number }) {
  G = geometry(w, h)
  trails = document.createElement("canvas")
  trails.width = Math.round(w * G.dpr)
  trails.height = Math.round(h * G.dpr)
  tctx = trails.getContext("2d")
  tctx?.setTransform(G.dpr, 0, 0, G.dpr, 0, 0)
  paths = []
  marks = []
  bins = new Array(Math.ceil(w / BIN)).fill(0)
  clock = 0
  spawned = 0
  font = getComputedStyle(document.body).fontFamily
}

function step({ ctx, w, h, dt, rgba }: Frame) {
  if (!tctx || !trails) return

  // Launch.
  clock += dt
  while (clock > SPAWN) {
    clock -= SPAWN
    paths.push({ v: 0, t: 0, x: G.x0, y: G.y0, blue: spawned++ % 6 === 0, done: false })
  }

  // Fade the trail layer toward transparent.
  tctx.globalCompositeOperation = "destination-out"
  tctx.fillStyle = "rgba(0,0,0,0.012)"
  tctx.fillRect(0, 0, w, h)
  tctx.globalCompositeOperation = "source-over"

  // One step per frame: rough enough to read as a diffusion, smooth enough to read at all.
  const sub = 1
  const h1 = dt / sub
  tctx.lineWidth = 1.1
  for (const p of paths) {
    if (p.done) continue
    tctx.beginPath()
    tctx.moveTo(p.x, p.y)
    for (let s = 0; s < sub && !p.done; s++) {
      p.v += mu(p.v) * h1 + sigma(p.v) * Math.sqrt(h1) * gauss()
      p.t += h1
      p.x = G.x0 + (p.t / SECONDS) * (w - G.x0)
      p.y = G.y0 - p.v * G.scale
      if (p.v <= -1) {
        p.y = G.limit
        p.done = true
        const b = Math.floor(p.x / BIN)
        if (b >= 0 && b < bins.length) bins[b] += 1
        marks.push({ x: p.x, blue: true, age: 0 })
      } else if (p.x >= w) p.done = true
      tctx.lineTo(p.x, p.y)
    }
    const a = clearOfText(p.x, p.y, w, h)
    tctx.strokeStyle = p.blue ? rgba("ember", 0.95 * a) : rgba("meta", 0.5 * a)
    tctx.stroke()
  }
  paths = paths.filter((p) => !p.done)

  // Compose.
  ctx.fillStyle = rgba("page", 1)
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(trails, 0, 0, w, h)

  // The drawdown limit.
  ctx.setLineDash([3, 6])
  ctx.strokeStyle = rgba("ember", 0.6)
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, G.limit)
  ctx.lineTo(w, G.limit)
  ctx.stroke()
  ctx.setLineDash([])

  // The first-passage density: bars hanging under the limit. Counts decay
  // slowly, so the picture stays current and never needs a reset.
  const peak = Math.max(1, ...bins)
  const room = Math.min(h - G.limit - 30, 110)
  ctx.fillStyle = rgba("ember", 0.45)
  for (let i = 0; i < bins.length; i++) {
    bins[i] *= 0.9993
    const bh = (bins[i] / peak) * room
    if (bh > 0.5) ctx.fillRect(i * BIN + 2, G.limit + 4, BIN - 4, bh)
  }

  // Breach marks, fading over a few seconds.
  for (const m of marks) {
    m.age += dt
    const a = Math.max(0, 1 - m.age / 6)
    ctx.fillStyle = rgba("ember", a)
    ctx.beginPath()
    ctx.arc(m.x, G.limit, 3.5, 0, 2 * Math.PI)
    ctx.fill()
  }
  marks = marks.filter((m) => m.age < 6)

  // Labels.
  ctx.font = `12px ${font}`
  ctx.fillStyle = rgba("meta", 0.9)
  ctx.textAlign = "right"
  ctx.fillText("drawdown limit", w - 16, G.limit - 8)
  ctx.textAlign = "left"
  ctx.fillText("first-passage density", 16, G.limit + 4 + room * 0.5)
  ctx.fillText("today", G.x0 + 6, G.y0 - 10)
}

export default function SdeLiveField() {
  const ref = useCanvasLoop(setup, step, 60 * 12)
  return <canvas ref={ref} className="block w-full h-full" aria-hidden="true" />
}
