"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { navTabs } from "@/lib/links"
import ThemeToggle from "@/components/ThemeToggle"

// The masthead: the name at the left, the page tabs centred, the theme toggle
// at the right. Off-site links live on the home page and in the footer. The
// outer columns are equal-width, which keeps the tabs on the centre line.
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

        <div className="justify-self-end flex items-center">
          <ThemeToggle />
        </div>
      </div>
    </nav>
  )
}
