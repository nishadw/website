"use client"

import { useEffect, useRef } from "react"

export type Palette = { page: string; meta: string; ink: string; ember: string }
export type Frame = {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  dt: number
  t: number
  color: Palette
  // rgb(… / a) for a palette role at alpha a.
  rgba: (role: keyof Palette, a: number) => string
}

const read = (): Palette => {
  const s = getComputedStyle(document.documentElement)
  const v = (n: string) => s.getPropertyValue(n).trim()
  return { page: v("--page"), meta: v("--meta"), ink: v("--ink"), ember: v("--ember") }
}

/* One canvas, sized to its box at device resolution, driven by
 * requestAnimationFrame. The loop
 *   - stops while the canvas is off screen,
 *   - holds still while <html data-motion-paused> is set (the Pause button),
 *   - re-reads the palette when the theme changes,
 *   - under reduced motion, runs `stillSteps` steps once and then stops,
 *     leaving a finished still frame.
 * `setup` runs on mount and on every resize; `step` draws one frame. */
export function useCanvasLoop(
  setup: (f: Omit<Frame, "dt" | "t">) => void,
  step: (f: Frame) => void,
  stillSteps = 240
) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let color = read()
    const rgba = (role: keyof Palette, a: number) => `rgb(${color[role]} / ${a})`
    let w = 0
    let h = 0
    let raf = 0
    let visible = true
    let last = 0
    let t = 0
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const size = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = rgba("page", 1)
      ctx.fillRect(0, 0, w, h)
      setup({ ctx, w, h, color, rgba })
      if (reduced) for (let i = 0; i < stillSteps; i++) step({ ctx, w, h, dt: 1 / 60, t: i / 60, color, rgba })
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min((now - (last || now)) / 1000, 1 / 20)
      last = now
      if (!visible || document.documentElement.hasAttribute("data-motion-paused")) return
      t += dt
      step({ ctx, w, h, dt, t, color, rgba })
    }

    size()
    const ro = new ResizeObserver(size)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    const mo = new MutationObserver(() => {
      color = read()
      size()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    if (!reduced) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
    }
    // setup and step are module-level functions in each field; they never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return ref
}

// How much a point should show, 0..1, given the text block at the top left:
// faint behind the text, full elsewhere. On narrow or tall screens the field
// sits below the text (see HomeHero), so nothing needs dimming.
export function clearOfText(x: number, y: number, w: number, h: number) {
  if (w < 768 || h / w > 0.75) return 1
  const dx = Math.max(0, x - w * 0.42) / (w * 0.08)
  const dy = Math.max(0, y - h * 0.58) / (h * 0.08)
  return Math.min(1, 0.1 + Math.max(dx, dy))
}
