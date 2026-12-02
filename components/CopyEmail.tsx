"use client"

import { useState } from "react"
import posthog from "posthog-js"

// The address is assembled on click, so it never sits in the HTML for a
// scraper to read. Once revealed it stays on screen as a mailto link, for
// anyone whose clipboard is blocked or who would rather read it.
const parts = ["nishad.wajge", "gmail.com"]

export default function CopyEmail({ className = "" }: { className?: string }) {
  const [address, setAddress] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  if (address) {
    return (
      <span className={className}>
        <a href={`mailto:${address}`} className="text-accent hover:underline">
          {address}
        </a>
        {copied && <span className="text-meta"> (copied)</span>}
      </span>
    )
  }

  return (
    <button
      type="button"
      className={`text-accent hover:underline ${className}`}
      onClick={async () => {
        const a = parts.join("@")
        setAddress(a)
        posthog.capture("email_revealed")
        try {
          await navigator.clipboard.writeText(a)
          setCopied(true)
        } catch {
          // Clipboard refused; the address is on screen regardless.
        }
      }}
    >
      Copy email
    </button>
  )
}
