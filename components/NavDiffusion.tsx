"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"

/* The home page's diffusion, carried into the masthead.
 *
 * The dot: a small blue mark under the current tab. On a page change it
 * travels to the new tab along a short random walk, so it wobbles instead
 * of sliding, and it hides on pages with no tab (the home page).
 *
 * The bar: on any click that leaves the page for another one on the site, a
 * random walk draws along the masthead's bottom edge from the left and ends
 * under the tab being opened, where the dot then lands. It doubles as the
 * loading signal. Under reduced motion the bar never draws and the dot jumps.
 */

const gauss = () => {
  let u = 0
  while (!u) u = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random())
}

// A Brownian bridge from (x0, 0) to (x1, 0): a random walk pinned at both ends.
function bridge(x0: number, x1: number, step: number, amp: number) {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / step))
  const walk = [0]
  for (let i = 1; i <= n; i++) walk.push(walk[i - 1] + gauss())
  const end = walk[n]
  const scale = amp / Math.sqrt(n)
  return walk.map((w, i) => ({ x: x0 + ((x1 - x0) * i) / n, y: (w - (end * i) / n) * scale }))
}

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export default function NavDiffusion({
  pathname,
  navRef,
  tabs,
}: {
  pathname: string
  navRef: RefObject<HTMLElement | null>
  tabs: RefObject<Map<string, HTMLElement>>
}) {
  const dotRef = useRef<HTMLSpanElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const dotX = useRef<number | null>(null)
  const [bar, setBar] = useState<{ d: string; key: number } | null>(null)

  // Centre of a tab, in the masthead's own coordinates.
  const centre = useCallback(
    (href: string) => {
      const el = tabs.current?.get(href)
      // The dot's parent is the masthead. On the first render the parent's own
      // ref is not attached yet (refs attach child-first), so ask the DOM.
      const nav = dotRef.current?.parentElement ?? navRef.current
      if (!el || !nav) return null
      const a = el.getBoundingClientRect()
      const b = nav.getBoundingClientRect()
      return a.left - b.left + a.width / 2
    },
    [navRef, tabs]
  )

  // The dot follows the current page.
  useLayoutEffect(() => {
    const dot = dotRef.current
    if (!dot) return
    const x = centre(pathname)
    if (x === null) {
      dot.style.opacity = "0"
      return
    }
    const from = dotX.current
    dotX.current = x
    dot.style.opacity = "1"
    if (from === null || reduced()) {
      dot.style.transform = `translateX(${x}px)`
      return
    }
    const frames = bridge(from, x, 14, 5).map((p) => ({ transform: `translate(${p.x}px, ${p.y}px)` }))
    dot.animate(frames, { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = () => {
      dot.style.transform = `translateX(${x}px)`
    }
  }, [pathname, centre])

  // Keep the dot under its tab when the window changes size.
  useEffect(() => {
    const onResize = () => {
      const x = centre(pathname)
      if (x === null || !dotRef.current) return
      dotX.current = x
      dotRef.current.getAnimations().forEach((a) => a.cancel())
      dotRef.current.style.transform = `translateX(${x}px)`
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [pathname, centre])

  // Start the bar on any click that goes to another page on the site.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!a || a.target === "_blank") return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      if (reduced() || !navRef.current) return
      const w = navRef.current.getBoundingClientRect().width
      const end = centre(url.pathname) ?? w
      // Drawn in a 20px strip at the masthead's foot, centred 12px down it.
      const pts = bridge(0, end, 6, 12)
      const y = (v: number) => Math.min(19, Math.max(3, v + 12)).toFixed(1)
      setBar({ d: `M${pts.map((p) => `${p.x.toFixed(1)},${y(p.y)}`).join("L")}`, key: Date.now() })
    }
    document.addEventListener("click", onClick, { capture: true })
    return () => document.removeEventListener("click", onClick, { capture: true })
  }, [navRef, centre])

  // Draw the bar, hold it a beat, fade it.
  useEffect(() => {
    const p = pathRef.current
    if (!bar || !p) return
    const anim = p.animate(
      [
        { strokeDashoffset: 1, opacity: 1 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.55 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.7 },
        { strokeDashoffset: 0, opacity: 0 },
      ],
      { duration: 900, easing: "ease-out", fill: "forwards" }
    )
    anim.onfinish = () => setBar(null)
    return () => anim.cancel()
  }, [bar])

  return (
    <>
      {bar && (
        // A zero-height SVG is not painted at all, so the strip has real height.
        <svg className="pointer-events-none absolute left-0 -bottom-[6px] w-full h-[20px] overflow-visible" aria-hidden="true">
          <path
            key={bar.key}
            ref={pathRef}
            d={bar.d}
            pathLength={1}
            fill="none"
            strokeDasharray="1"
            strokeDashoffset="1"
            strokeLinejoin="round"
            className="stroke-ember"
            strokeWidth="1.3"
          />
        </svg>
      )}
      <span
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 bottom-[5px] -ml-[3px] h-[6px] w-[6px] rounded-full bg-ember opacity-0 transition-opacity"
      />
    </>
  )
}
