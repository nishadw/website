"use client"

import { useState } from "react"

// A small "Copy" control for a block of text such as a BibTeX entry.
export default function CopyText({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="text-[14px] text-accent hover:underline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1600)
        } catch {
          // Clipboard refused; the text is selectable on screen.
        }
      }}
    >
      {done ? "Copied" : label}
    </button>
  )
}
