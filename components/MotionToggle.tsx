"use client"

import { useState } from "react"

/* Pauses every moving thing on the page: the home field's canvas loop reads
   a root attribute (see components/fields/useCanvasLoop.ts), and SVG
   animations stop on their own clocks.
   Anything that moves for more than five seconds needs a control like this
   (WCAG 2.2.2). */
export default function MotionToggle({ className = "" }: { className?: string }) {
  const [paused, setPaused] = useState(false)

  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => {
        const next = !paused
        setPaused(next)
        document.documentElement.toggleAttribute("data-motion-paused", next)
        document.querySelectorAll("svg").forEach((svg) => (next ? svg.pauseAnimations() : svg.unpauseAnimations()))
      }}
      className={`inline-flex items-center gap-2 text-[14px] text-meta hover:text-ink ${className}`}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="fill-current">
        {paused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
      </svg>
      {paused ? "Play" : "Pause"}
    </button>
  )
}
