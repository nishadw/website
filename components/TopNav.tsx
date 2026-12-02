"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { navTabs, externalLinks } from "@/lib/links"
import ThemeToggle from "@/components/ThemeToggle"

// A three-zone masthead: the name at the left, the page tabs centred, the
// off-site links held to the right. The tabs and the links are deliberately
// kept apart, so a tab is never mistaken for something that leaves the site.
// The outer columns are equal-width, which is what keeps the tabs on the
// centre line whatever the name's width happens to be.
export default function TopNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-12 bg-page/90 backdrop-blur-sm">
      <div className="h-full grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8">
        <Link
          href="/"
          aria-label="Nishad Wajge, home"
          className="justify-self-start text-[16px] sm:text-[18px] text-ink whitespace-nowrap"
        >
          <span className="sm:hidden">NW</span>
          <span className="hidden sm:inline">Nishad Wajge</span>
        </Link>

        <div className="justify-self-center flex items-center gap-5 sm:gap-8 text-[15px] sm:text-[18px] text-meta">
          {navTabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={pathname === t.href ? "page" : undefined}
              className={`whitespace-nowrap hover:text-ink hover:underline ${pathname === t.href ? "text-accent underline" : ""}`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {/* Off-site links drop out on narrow screens, where the home page and
            the footer carry them. The theme toggle stays at every width. */}
        <div className="justify-self-end flex items-center gap-5 text-[14px] text-meta">
          {externalLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline hover:text-ink hover:underline"
            >
              {l.label}
            </a>
          ))}
          <ThemeToggle />
        </div>
      </div>
    </nav>
  )
}
