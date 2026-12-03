"use client"

import { useState, type CSSProperties, type ReactNode } from "react"

export type Scene = {
  caption: string
  // Drawn beneath the persisting objects: grounds, grids, axes.
  under?: ReactNode
  // Drawn above them: labels, brackets, anything that must stay readable.
  node?: ReactNode
}

const VB_W = 360
const VB_H = 220

// Where in the cycle each panel is fully shown (see the scene keyframes in
// app/figures.css). Seeking there and pausing holds that panel still.
const SEEK = [0.17, 0.51, 0.835]

/* One three-panel plate. It loops on its own; hovering pauses it, and the
 * three step marks are buttons that jump to a panel and hold it there, which
 * is also the keyboard way to stop the motion. Pressing the held step again
 * lets it run. */
export default function Plate({
  label,
  scenes,
  carriers,
  dur = "15s",
}: {
  label: string
  scenes: Scene[]
  // The objects that persist across all three panels.
  carriers?: ReactNode
  dur?: string
}) {
  const [step, setStep] = useState<number | null>(null)

  const style = { "--dur": dur, ...(step !== null ? { "--seek": `${SEEK[step] * parseFloat(dur)}s` } : {}) } as CSSProperties

  return (
    <figure className="fig" style={style} data-held={step !== null ? "" : undefined}>
      {/* Keyed on the held step: Chrome keeps a paused animation's clock when
          its delay changes, so the seek only lands on a fresh mount. */}
      <svg
        key={`svg-${step}`}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ aspectRatio: `${VB_W} / ${VB_H}` }}
        className="block w-full h-auto"
        role="img"
        aria-label={label}
      >
        <rect x="0.5" y="0.5" width={VB_W - 1} height={VB_H - 1} fill="none" className="stroke-hair" />

        {scenes.map((s, i) =>
          s.under ? (
            <g key={`u${i}`} className={`fig-anim a-s${i + 1}`}>
              {s.under}
            </g>
          ) : null
        )}

        {carriers}

        {scenes.map((s, i) =>
          s.node ? (
            <g key={`n${i}`} className={`fig-anim a-s${i + 1}`}>
              {s.node}
            </g>
          ) : null
        )}
      </svg>

      <figcaption className="mt-2.5 flex items-start justify-between gap-4">
        <span key={`cap-${step}`} className="relative block flex-1 h-[62px] prose-serif text-[15px] leading-[1.35] text-body italic">
          {scenes.map((s, i) => (
            <span key={i} className={`absolute inset-0 fig-anim a-s${i + 1}`}>
              {s.caption}
            </span>
          ))}
        </span>
        <span className="flex items-center gap-0.5 shrink-0 -mt-1">
          {scenes.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setStep(step === i ? null : i)}
              aria-label={step === i ? `Resume the animation` : `Hold on panel ${i + 1} of ${scenes.length}`}
              aria-pressed={step === i}
              className="group py-3 px-1"
            >
              <span className="relative block h-[3px] w-[16px] bg-hair group-hover:bg-meta/60">
                <span key={`tick-${step}`} className={`absolute inset-0 bg-accent fig-anim a-s${i + 1}`} />
              </span>
            </button>
          ))}
        </span>
      </figcaption>
    </figure>
  )
}
