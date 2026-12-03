"use client"

import { clearOfText, useCanvasLoop, type Frame } from "./useCanvasLoop"

/* E · A learned flow field. Fourteen hundred particles follow
 *   dX = μθ(X) dt + σ dW
 * where the drift μθ is a tiny fixed "network": a sum of tanh units over
 * position, giving a smooth field of currents that runs left to right with
 * eddies. Each particle leaves a short trail (the canvas is washed with the
 * page colour every frame), lives a few seconds, and is reborn elsewhere.
 * One in twenty is drawn in blue.
 */

const N = 1400
const SIGMA = 18

// A fixed two-layer tanh "network" from (x, y) in [0,1]² to an angle.
const UNITS = Array.from({ length: 10 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453
  const r = (k: number) => {
    const v = Math.sin(a * (k + 1)) * 10000
    return v - Math.floor(v)
  }
  return { wx: (r(1) - 0.5) * 9, wy: (r(2) - 0.5) * 9, b: (r(3) - 0.5) * 4, out: (r(4) - 0.5) * 1.3 }
})
const angle = (x: number, y: number) => UNITS.reduce((s, u) => s + u.out * Math.tanh(u.wx * x + u.wy * y + u.b), 0)

type P = { x: number; y: number; age: number; life: number; blue: boolean }
let ps: P[] = []

const spawn = (w: number, h: number, p?: P): P => {
  const q = p ?? ({} as P)
  q.x = Math.random() * w
  q.y = Math.random() * h
  q.age = 0
  q.life = 3 + Math.random() * 5
  q.blue = Math.random() < 0.05
  return q
}

function setup({ w, h }: { w: number; h: number }) {
  ps = Array.from({ length: N }, () => spawn(w, h))
  ps.forEach((p) => (p.age = Math.random() * p.life))
}

function step({ ctx, w, h, dt, rgba }: Frame) {
  // Wash: older trail pixels fade toward the page colour.
  ctx.fillStyle = rgba("page", 0.05)
  ctx.fillRect(0, 0, w, h)
  ctx.lineWidth = 1.2
  const speed = Math.max(w, h) * 0.06
  for (const p of ps) {
    const a = angle(p.x / w, p.y / h)
    const nx = p.x + (Math.cos(a) * speed + SIGMA * (Math.random() - 0.5) * 2) * dt
    const ny = p.y + (Math.sin(a) * speed * 0.6 + SIGMA * (Math.random() - 0.5) * 2) * dt
    const fade = Math.sin(Math.PI * Math.min(1, p.age / p.life))
    const alpha = fade * clearOfText(p.x, p.y, w, h) * (p.blue ? 1 : 0.75)
    ctx.strokeStyle = p.blue ? rgba("ember", alpha) : rgba("meta", alpha)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(nx, ny)
    ctx.stroke()
    p.x = nx
    p.y = ny
    p.age += dt
    if (p.age > p.life || p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10) spawn(w, h, p)
  }
}

export default function FlowField() {
  const ref = useCanvasLoop(setup, step, 300)
  return <canvas ref={ref} className="block w-full h-full" aria-hidden="true" />
}
