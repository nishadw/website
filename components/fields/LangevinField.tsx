"use client"

import { clearOfText, useCanvasLoop, type Frame } from "./useCanvasLoop"

/* F · Langevin descent on a loss landscape. The page is a contour map of a
 * potential U (a shallow bowl with several wells). Particles follow
 *   dX = −∇U(X) dt + √(2T) dW
 * with the temperature T annealed over each particle's life: hot and
 * wandering when born, cold and settled before it is reborn. Stochastic
 * gradient descent is this equation, so it is optimisation and diffusion in
 * one picture. Trails fade; the contours stay.
 */

const WELLS = [
  { u: 0.62, v: 0.66, a: 1.0, s: 0.1 },
  { u: 0.84, v: 0.36, a: 0.8, s: 0.09 },
  { u: 0.46, v: 0.86, a: 0.7, s: 0.08 },
  { u: 0.92, v: 0.8, a: 0.9, s: 0.07 },
  { u: 0.28, v: 0.74, a: 0.5, s: 0.1 },
  { u: 0.72, v: 0.18, a: 0.45, s: 0.08 },
]
const N = 240

let W = 1
let H = 1
let contours: HTMLCanvasElement | null = null
type P = { x: number; y: number; age: number; life: number; blue: boolean }
let ps: P[] = []

// Potential in page-normalised coordinates (u = x/W, v = y/H).
const U = (u: number, v: number) => {
  let s = 0.5 * ((u - 0.65) ** 2 + (v - 0.6) ** 2)
  for (const k of WELLS) s -= k.a * 0.1 * Math.exp(-((u - k.u) ** 2 + ((v - k.v) * (H / W)) ** 2) / (2 * k.s * k.s))
  return s
}

// Marching squares: every level set of U as line segments, drawn once.
function drawContours(w: number, h: number, meta: string) {
  const c = document.createElement("canvas")
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  c.width = w * dpr
  c.height = h * dpr
  const g = c.getContext("2d")!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.strokeStyle = `rgb(${meta})`
  g.lineWidth = 1
  const cell = 8
  const nx = Math.ceil(w / cell) + 1
  const ny = Math.ceil(h / cell) + 1
  const val = Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => U((i * cell) / w, (j * cell) / h)))
  const flat = val.flat()
  const lo = Math.min(...flat)
  const hi = Math.max(...flat)
  g.beginPath()
  for (let L = 1; L < 26; L++) {
    const lev = lo + ((hi - lo) * L) / 26
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const a = val[j][i], b = val[j][i + 1], c2 = val[j + 1][i + 1], d = val[j + 1][i]
        const x = i * cell, y = j * cell
        const pts: [number, number][] = []
        const edge = (p: number, q: number, x1: number, y1: number, x2: number, y2: number) => {
          if ((p < lev) !== (q < lev)) {
            const t = (lev - p) / (q - p)
            pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t])
          }
        }
        edge(a, b, x, y, x + cell, y)
        edge(b, c2, x + cell, y, x + cell, y + cell)
        edge(c2, d, x + cell, y + cell, x, y + cell)
        edge(d, a, x, y + cell, x, y)
        for (let k = 0; k + 1 < pts.length; k += 2) {
          g.moveTo(pts[k][0], pts[k][1])
          g.lineTo(pts[k + 1][0], pts[k + 1][1])
        }
      }
  }
  g.stroke()
  // Fade the contours behind the text block.
  g.globalCompositeOperation = "destination-out"
  if (!(w < 768 || h / w > 0.75)) {
    const grad = g.createLinearGradient(0, 0, w * 0.55, h * 0.7)
    grad.addColorStop(0, "rgba(0,0,0,0.9)")
    grad.addColorStop(0.75, "rgba(0,0,0,0.9)")
    grad.addColorStop(1, "rgba(0,0,0,0)")
    g.fillStyle = grad
    g.fillRect(0, 0, w * 0.55, h * 0.7)
  }
  return c
}

const spawn = (p?: P): P => {
  const q = p ?? ({} as P)
  q.x = Math.random() * W
  q.y = Math.random() * H
  q.age = 0
  q.life = 5 + Math.random() * 5
  q.blue = Math.random() < 0.1
  return q
}

function setup({ w, h, color }: { w: number; h: number; color: { meta: string } }) {
  W = w
  H = h
  contours = drawContours(w, h, color.meta)
  ps = Array.from({ length: N }, () => spawn())
  ps.forEach((p) => (p.age = Math.random() * p.life))
}

function step({ ctx, w, h, dt, rgba }: Frame) {
  ctx.fillStyle = rgba("page", 0.06)
  ctx.fillRect(0, 0, w, h)
  if (contours) {
    // Redrawn faintly every frame against the wash: a steady, constant layer.
    ctx.globalAlpha = 0.012
    ctx.drawImage(contours, 0, 0, w, h)
    ctx.globalAlpha = 1
  }
  ctx.lineWidth = 1.3
  const e = 1e-3
  for (const p of ps) {
    const u = p.x / w
    const v = p.y / h
    const gu = (U(u + e, v) - U(u - e, v)) / (2 * e)
    const gv = (U(u, v + e) - U(u, v - e)) / (2 * e)
    const T = 0.00035 * (1 - p.age / p.life) ** 2
    const nx = p.x + (-gu * 0.5 * w * dt + Math.sqrt(2 * T * dt) * w * gaussish())
    const ny = p.y + (-gv * 0.5 * h * dt + Math.sqrt(2 * T * dt) * h * gaussish())
    const fade = Math.min(1, p.age / 0.6, (p.life - p.age) / 0.8)
    const alpha = Math.max(0, fade) * clearOfText(p.x, p.y, w, h) * (p.blue ? 1 : 0.55)
    ctx.strokeStyle = p.blue ? rgba("ember", alpha) : rgba("meta", alpha)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(nx, ny)
    ctx.stroke()
    p.x = nx
    p.y = ny
    p.age += dt
    if (p.age > p.life) spawn(p)
  }
}

const gaussish = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2

export default function LangevinField() {
  const ref = useCanvasLoop(setup, step, 400)
  return <canvas ref={ref} className="block w-full h-full" aria-hidden="true" />
}
