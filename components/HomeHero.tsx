import type { ReactNode } from "react"
import CopyEmail from "@/components/CopyEmail"
import MotionToggle from "@/components/MotionToggle"
import { externalLinks } from "@/lib/links"

// The name, one line, the proof, the links, over a field. The home page and
// the /lab comparison both render this, so a candidate field is judged in
// the layout it would actually ship in.
export default function HomeHero({ field, tag }: { field: ReactNode; tag?: ReactNode }) {
  return (
    <section className="relative h-[calc(100svh-3rem)] min-h-[520px] overflow-hidden bg-page">
      {/* Full height only on landscape screens, where the text sits in empty sky
          at the top left. Anything taller keeps the field to the lower half. */}
      <div className="absolute inset-x-0 bottom-0 h-[55%] [@media(min-width:768px)_and_(min-aspect-ratio:4/3)]:h-full">
        {field}
      </div>

      <div className="relative max-w-[1280px] mx-auto px-6 sm:px-12 pt-[14vh]">
        <h1 className="text-[40px] sm:text-[52px] leading-[1.15] text-ink">Nishad Wajge</h1>

        <p className="prose-serif text-[20px] sm:text-[22.75px] leading-[1.25] text-body mt-4 max-w-[30rem]">
          Researcher and engineer working on software, game theory, statistics, and machine learning.
        </p>

        {/* Who vouches for the line above: school, employers, venues. */}
        <div className="mt-6 space-y-1 text-[14px] leading-[1.5] text-meta">
          <p>B.S. Computer Science, University of Maryland, December 2026</p>
          <p>Amazon · General Dynamics · NeurIPS 2024 · Computational Statistics</p>
        </div>

        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[16px] text-meta">
          <CopyEmail />
          {externalLinks.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
              {l.label}
            </a>
          ))}
        </p>
      </div>

      {tag && <div className="absolute left-6 sm:left-12 bottom-6 text-[14px] text-meta">{tag}</div>}
      <MotionToggle className="absolute right-6 sm:right-12 bottom-6" />
    </section>
  )
}
