import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import Footer from "@/components/Footer"
import PageHeader from "@/components/PageHeader"
import SectionHeader from "@/components/SectionHeader"
import ProjectDetail from "@/components/ProjectDetail"
import { independentProjects } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Interests · Nishad Wajge",
  description: "Reading, golf, film, and a systematic corner of a discretionary portfolio.",
}

// Each pastime: what it is, then a line on why. The notes are drafts.
const pastimes: { label: string; detail: ReactNode; note: string }[] = [
  {
    label: "Golf",
    detail: (
      <>
        Competitive, handicap 2.3. It is also where my first paper started:{" "}
        <Link href="/research#match-play" className="text-accent hover:underline">
          match play as a stochastic game
        </Link>
        .
      </>
    ),
    note: "A round is eighteen small decisions under uncertainty, scored one at a time.",
  },
  {
    label: "Reading",
    detail: "The Brothers Karamazov, White Nights, Letters from a Stoic",
    note: "Russians and Stoics: long arguments about how to live, from opposite ends.",
  },
  {
    label: "Movies",
    detail: "The Godfather, Schindler's List, 12 Angry Men, Ratatouille",
    note: "Mostly films about judgment under pressure. Ratatouille counts.",
  },
]

export default function InterestsPage() {
  return (
    <div className="bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-20 pb-28">

        <PageHeader title="Interests" />

        <section className="mb-20">
          <SectionHeader number="1" label="Pastimes" />
          {pastimes.map((h) => (
            <div key={h.label} className="grid sm:grid-cols-[13rem_minmax(0,1fr)] gap-x-10 gap-y-1 py-4 border-b border-hair">
              <span className="text-[14px] text-meta pt-1">{h.label}</span>
              <span>
                <span className="block prose-serif text-[18.5px] leading-[1.45] text-body">{h.detail}</span>
                <span className="block text-[14px] text-meta mt-1">{h.note}</span>
              </span>
            </div>
          ))}
        </section>

        <section className="mb-20">
          <SectionHeader number="2" label="Investing" />
          <p className="prose-serif text-[18.5px] leading-[1.45] text-body mt-5 max-w-[46rem]">
            I own a small handful of companies based on a belief of future macro trends. Most of my
            choices are discretionary, but I have begun to use a systematic approach for a small portion of the portfolio.
          </p>

          {/* The systematic part, in full. */}
          {independentProjects.map((project) => (
            <div key={project.id} id={project.id} className="mt-12 pt-10 border-t border-hair scroll-mt-20">
              <ProjectDetail project={project} showContext={false} />
            </div>
          ))}
        </section>

        {/* Footer */}
        <Footer />

      </div>
    </div>
  )
}
