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

// Each pastime: what it is, then a line on why.
// Each pastime: what it is, then a second line beneath.
const pastimes: { label: string; detail: string; note: ReactNode }[] = [
  {
    label: "Golf",
    detail: "Competitive, handicap 2.3.",
    note: (
      <>
        Also where my first paper started:{" "}
        <Link href="/research#match-play" className="text-accent hover:underline">
          match play as a stochastic game
        </Link>
        .
      </>
    ),
  },
  {
    label: "Classical",
    detail: "Mahler, Saint-Saëns, Elgar",
    note: "Mahler for scale, Saint-Saëns for color, Elgar for melody.",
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
            Most of the book sits in index funds. The rest is a handful of companies, each held on a written
            thesis with the condition that would end it. The aim is compound growth per unit of drawdown, and
            Norman, below, is the research desk behind those calls.
          </p>

          {/* The desk, in full. */}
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
