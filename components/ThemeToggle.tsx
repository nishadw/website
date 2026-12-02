"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import posthog from "posthog-js"

// Sits in the masthead. Before mount the stored theme is unknown, so the
// button renders empty rather than show the wrong icon.
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const isDark = resolvedTheme === "dark"
  const label = !mounted ? "Toggle theme" : isDark ? "Switch to light theme" : "Switch to dark theme"

  return (
    <button
      type="button"
      onClick={() => {
        const next = isDark ? "light" : "dark"
        setTheme(next)
        posthog.capture("theme_toggled", { theme: next })
      }}
      aria-label={label}
      title={label}
      className="h-8 w-8 -mr-1.5 flex items-center justify-center text-meta hover:text-ink transition-colors"
    >
      {mounted && (isDark ? <SunIcon /> : <MoonIcon />)}
    </button>
  )
}

function SunIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}
