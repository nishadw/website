"use client"

import Link from "next/link"
import { useRef } from "react"
import { usePathname } from "next/navigation"
import { navTabs } from "@/lib/links"
import NavDiffusion from "@/components/NavDiffusion"
import ThemeToggle from "@/components/ThemeToggle"

// The masthead: the name at the left, the page tabs centred (the current one
// marked by a blue dot, see NavDiffusion), Login (the desk's
// door) and the theme toggle at the right. Off-site links live on the home page and in the footer. The
// outer columns are equal-width, which keeps the tabs on the centre line.
export default function TopNav() {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const tabs = useRef(new Map<string, HTMLElement>())

  return (
    <nav ref={navRef} className="fixed top-0 left-0 right-0 z-50 h-12 bg-page/90 backdrop-blur-sm">
      <div className="h-full grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 px-5 sm:px-8">
        <Link
          href="/"
          aria-label="Nishad Wajge, home"
          className="justify-self-start text-[16px] sm:text-[18px] text-ink whitespace-nowrap"
        >
          <span className="sm:hidden">NW</span>
          <span className="hidden sm:inline">Nishad Wajge</span>
        </Link>

        <div className="justify-self-center flex items-center gap-4 sm:gap-8 text-[15px] sm:text-[18px] text-meta">
          {navTabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              ref={(el) => {
                if (el) tabs.current.set(t.href, el)
                else tabs.current.delete(t.href)
              }}
              aria-current={pathname === t.href ? "page" : undefined}
              className={`whitespace-nowrap hover:text-ink hover:underline ${pathname === t.href ? "text-ink" : ""}`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        <div className="justify-self-end flex items-center gap-2 sm:gap-6">
          {/* The desk's door: /stocks redirects to its page, and #login focuses its passkey button. */}
          <a
            href="/stocks#login"
            aria-label="Login"
            className="whitespace-nowrap text-[16px] text-meta hover:text-ink hover:underline"
          >
            {/* a lock on phones, where the bar has no room for the word */}
            <svg className="sm:hidden" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <rect x="3" y="7" width="10" height="7" rx="1" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
            </svg>
            <span className="hidden sm:inline">Login</span>
          </a>
          <ThemeToggle />
        </div>
      </div>

      {/* The current-tab dot and the random-walk loading bar. */}
      <NavDiffusion pathname={pathname} navRef={navRef} tabs={tabs} />
    </nav>
  )
}
