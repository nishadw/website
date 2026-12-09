import type { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/Footer"
import PageHeader from "@/components/PageHeader"
import Publication from "@/components/Publication"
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

        <section aria-label="Publications" className="mt-4">
          {researchProjects.map((p) => {
            const paper = p.researchId ? paperById(p.researchId) : undefined
            return paper ? <Publication key={p.id} paper={paper} project={p} /> : null
          })}
        </section>

        <Footer className="mt-12" />

      </div>
    </div>
  )
}
