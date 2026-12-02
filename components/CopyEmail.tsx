"use client"

import { useState } from "react"
import posthog from "posthog-js"

// Reads "Email". A click copies the address and says so; the address is
// assembled only then, so it never sits in the HTML for a scraper. If the
// clipboard is refused, the address appears as a mailto link instead.
const parts = ["nishad.wajge", "gmail.com"]

export default function CopyEmail({ className = "" }: { className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "shown">("idle")
  const address = parts.join("@")

  if (state === "shown") {
    return (
      <a href={`mailto:${address}`} className={`text-accent hover:underline ${className}`}>
        {address}
      </a>
    )
  }

  return (
    <button
      type="button"
      title="Copy email address"
      className={`text-accent hover:underline ${className}`}
      onClick={async () => {
        posthog.capture("email_copied")
        try {
          await navigator.clipboard.writeText(address)
          setState("copied")
          setTimeout(() => setState("idle"), 1800)
        } catch {
          setState("shown")
        }
      }}
    >
      <span aria-live="polite">{state === "copied" ? "Copied" : "Email"}</span>
    </button>
  )
}
