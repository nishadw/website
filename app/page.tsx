import CopyEmail from "@/components/CopyEmail"
import HeroField from "@/components/HeroField"
import { externalLinks } from "@/lib/links"

// The home page is the name, one line, and the field. Experience and research
// are a tab away in the masthead; repeating them here only made a CV of it.
export default function HomePage() {
  return (
    <section className="relative h-[calc(100svh-3rem)] min-h-[520px] overflow-hidden bg-page">
      {/* On a phone the field keeps to the lower half, clear of the text. */}
      <div className="absolute inset-x-0 bottom-0 h-[55%] md:h-full">
        <HeroField />
      </div>

      <div className="relative max-w-[1280px] mx-auto px-6 sm:px-12 pt-[14vh]">
        <h1 className="text-[40px] sm:text-[52px] leading-[1.15] text-ink">Nishad Wajge</h1>

        <p className="prose-serif text-[20px] sm:text-[22.75px] leading-[1.25] text-body mt-4 max-w-[30rem]">
          Researcher and engineer working on software, game theory, statistics, and machine learning.
        </p>

        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[16px] text-meta">
          <CopyEmail />
          {externalLinks.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
              {l.label}
            </a>
          ))}
        </p>
      </div>
    </section>
  )
}
