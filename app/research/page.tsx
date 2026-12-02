import type { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/Footer"
import PageHeader from "@/components/PageHeader"
import ProjectDetail from "@/components/ProjectDetail"
import { researchProjects } from "@/lib/projects"
import Citation from "@/components/Citation"
import { allResearch, paperById, venueLine } from "@/lib/research"

// One ScholarlyArticle per published paper, so search engines can tie each
// title to its venue and to its author.
// Only papers he is an author of: claiming authorship of the rest would be wrong.
const papersLd = allResearch
  .filter((p) => p.href && p.authors)
  .map((p) => ({
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: p.publishedTitle ?? p.title,
    url: p.href,
    datePublished: p.year ? String(p.year) : undefined,
    isPartOf: p.publisher,
    author: p.authors!.map((name) => ({ "@type": "Person", name })),
  }))

export const metadata: Metadata = {
  title: "Research · Nishad Wajge",
  description:
    "Drawdown risk as a first-passage probability under neural SDEs, standardized difficulty labels for profiling LLMs, match play as a Markov decision process, and implicit bias in hospital triage.",
}

export default function ResearchPage() {
  return (
    <div className="bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-20 pb-28">

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(papersLd) }} />

        <PageHeader
          title="Research"
          lead={
            <>
              Papers and independent work on stochastic processes, game theory, and how models are
              evaluated. Work done inside a role is written up under that role on{" "}
              <Link href="/experience" className="text-accent hover:underline">
                Experience
              </Link>
              .
            </>
          }
        />

        {/* The index: what a reviewer scans before deciding what to read. */}
        <section className="mb-20" aria-label="Publications">
          <div className="hidden sm:grid grid-cols-[2.5rem_minmax(0,1fr)_16rem_9rem] gap-x-6 pb-3 border-b border-hair text-[14px] text-meta">
            <span>No.</span>
            <span>Title</span>
            <span>Venue</span>
            <span>Role</span>
          </div>
          {allResearch.map((p, i) => (
            <a
              key={p.id}
              href={`#${p.id}`}
              className="group grid grid-cols-[2.5rem_minmax(0,1fr)] sm:grid-cols-[2.5rem_minmax(0,1fr)_16rem_9rem] gap-x-6 gap-y-1 py-4 border-b border-hair"
            >
              <span className="text-[14px] text-meta tnum pt-0.5">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[17px] leading-[1.35] text-ink group-hover:text-accent group-hover:underline">{p.title}</span>
              <span className="col-start-2 sm:col-start-auto text-[14px] text-meta pt-0.5">
                {venueLine(p)}
                {p.alsoIn && <span className="block">Also in {p.alsoIn}</span>}
              </span>
              <span className="col-start-2 sm:col-start-auto text-[14px] text-meta pt-0.5">{p.status}</span>
            </a>
          ))}
        </section>

        {researchProjects.map((p) => {
          const paper = p.researchId ? paperById(p.researchId) : undefined
          return (
            <section key={p.id} id={p.id} className="py-12 border-t border-hair scroll-mt-20">
              <ProjectDetail project={p} />
              {paper && (paper.authors || paper.publishedTitle) && (
                <div className="md:ml-[calc(360px+3.5rem)]">
                  <Citation paper={paper} />
                </div>
              )}
            </section>
          )
        })}

        <Footer className="mt-12" />

      </div>
    </div>
  )
}
