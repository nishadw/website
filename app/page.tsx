import Link from "next/link"
import CopyEmail from "@/components/CopyEmail"
import FirstPassage from "@/components/FirstPassage"
import Footer from "@/components/Footer"
import SectionHeader from "@/components/SectionHeader"
import { groupExperience } from "@/lib/experience"
import { externalLinks } from "@/lib/links"
import { allResearch, type Paper } from "@/lib/research"

const groups = groupExperience()

/* Title at the left, particulars held to the right, both on one baseline.
   The title opens the write-up; the venue opens the paper itself, which is
   the click a reviewer actually wants. */
function PaperRow({ p }: { p: Paper }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-y-0.5 py-3 border-b border-hair">
      <Link href={`/research#${p.id}`} className="text-[19px] leading-snug text-ink hover:text-accent hover:underline">
        {p.title}
      </Link>
      <span className="text-[16px] text-meta sm:text-right sm:shrink-0 sm:pl-8">
        {p.href ? (
          <a href={p.href} target="_blank" rel="noreferrer" className="hover:text-accent hover:underline">
            {p.publisher}
          </a>
        ) : (
          p.publisher
        )}
        {" · "}
        {p.status}
      </span>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-20 pb-28">

        <header className="mb-16 grid md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] gap-x-12 gap-y-10 items-center">
          <div>
            <h1 className="text-[56px] sm:text-[68px] text-ink leading-[1.05] mb-7">Nishad Wajge</h1>

            <p className="text-[20px] leading-relaxed mb-4">
              Researcher and engineer interested in software, game theory, statistics, and machine learning.
            </p>

            <p className="text-[18px] text-meta flex flex-wrap gap-x-5 gap-y-1">
              <CopyEmail />
              {externalLinks.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
                  {l.label}
                </a>
              ))}
            </p>
          </div>

          <FirstPassage className="max-w-[560px] md:justify-self-end" />
        </header>

        {/* ── EXPERIENCE ──
            Grouped by employer: six roles read as four places, which is the
            shape of a CV header rather than a resume. */}
        <section className="mb-16">
          <SectionHeader
            label="Experience"
            action={
              <Link href="/experience" className="text-accent hover:underline">
                All roles →
              </Link>
            }
          />
          {groups.map((g) => (
            <div
              key={g.org}
              className="grid sm:grid-cols-[minmax(0,23rem)_1fr] gap-x-8 py-3 border-b border-hair"
            >
              <span className="text-[19px] leading-snug text-ink">{g.org}</span>
              <span>
                {g.roles.map((r) => (
                  <Link
                    key={r.id}
                    href={`/experience#${r.id}`}
                    className="group flex items-baseline justify-between gap-6"
                  >
                    <span className="text-[17px] text-meta group-hover:text-accent group-hover:underline">
                      {r.unit ? `${r.unit} · ${r.role}` : r.role}
                    </span>
                    <span className="text-[16px] text-meta tnum shrink-0">{r.period}</span>
                  </Link>
                ))}
              </span>
            </div>
          ))}
        </section>

        {/* ── RESEARCH ── Title, publisher, author status. Nothing else. */}
        <section className="mb-20">
          <SectionHeader
            label="Research"
            action={
              <Link href="/research" className="text-accent hover:underline">
                Full write-ups →
              </Link>
            }
          />
          {allResearch.map((p) => (
            <PaperRow key={p.id} p={p} />
          ))}
        </section>

        <Footer />

      </div>
    </div>
  )
}
