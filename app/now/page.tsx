import type { Metadata } from "next"
import Footer from "@/components/Footer"
import SectionHeader from "@/components/SectionHeader"
import ProjectDetail from "@/components/ProjectDetail"
import { independentProjects } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Interests · Nishad Wajge",
  description: "Reading, golf, film, and a systematic corner of a discretionary portfolio.",
}

const pastimes = [
  { label: "Reading",    detail: "The Brothers Karamazov, White Nights, Letters from a Stoic" },
  { label: "Golf",       detail: "A constant work in progress (Handicap: 2.3)" },
  { label: "Movies",     detail: "The Godfather, Schindler's List, 12 Angry Men, Ratatouille" },
]

export default function NowPage() {
  return (
    <div className="min-h-screen bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-20 pb-28">

        {/* Header */}
        <div className="mb-14">
          <h1 className="display-caps text-[52px] text-ink leading-[1.12]">
            Interests
          </h1>
        </div>

        {/* Pastimes */}
        <section className="mb-16">
          <SectionHeader label="Pastimes" />
          <div>
            {pastimes.map((h) => (
              <div key={h.label} className="flex items-start gap-6 py-3 border-b border-hair">
                <span className="text-[19px] text-ink w-28 shrink-0">{h.label}</span>
                <span className="text-[19px] text-body">{h.detail}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Investing */}
        <section className="mb-20">
          <SectionHeader label="Investing" />

          <div>
            <p className="text-[19px] text-body leading-relaxed mt-4">
              I own a small handful of companies based on a belief of future macro trends. Most of my
              choices are discretionary, but I have begun to use a systematic approach for a small portion of the portfolio.
            </p>

            {/* The systematic half, in full. */}
            {independentProjects.map((project) => (
              <div key={project.id} id={project.id} className="mt-10 pt-8 border-t border-hair scroll-mt-20">
                <ProjectDetail project={project} showContext={false} />
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <Footer />

      </div>
    </div>
  )
}
