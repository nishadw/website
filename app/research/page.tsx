import type { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/Footer"
import PageHeader from "@/components/PageHeader"
import Publication from "@/components/Publication"
import SectionHeader from "@/components/SectionHeader"
import { researchProjects } from "@/lib/projects"
import { allResearch, paperById } from "@/lib/research"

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

const entries = researchProjects.flatMap((project) => {
  const paper = project.researchId ? paperById(project.researchId) : undefined
  return paper ? [{ paper, project }] : []
})

// A paper with nowhere to link yet is still in preparation.
const sections = [
  { label: "In preparation", papers: entries.filter((e) => !e.paper.href) },
  { label: "Publications", papers: entries.filter((e) => e.paper.href) },
]

export const metadata: Metadata = {
  title: "Research · Nishad Wajge",
  description:
    "Neural SDEs for food waste reduction, match play as a stochastic game, standardized difficulty labels for profiling LLMs, and implicit bias in hospital triage.",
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

        {sections.map(({ label, papers }) => (
          <section key={label} className="mb-14">
            <SectionHeader label={label} />
            {papers.map(({ paper, project }) => (
              <Publication key={paper.id} paper={paper} project={project} />
            ))}
          </section>
        ))}

        <Footer className="mt-12" />

      </div>
    </div>
  )
}
