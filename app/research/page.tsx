import type { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/Footer"
import PageHeader from "@/components/PageHeader"
import ProjectDetail from "@/components/ProjectDetail"
import { researchProjects } from "@/lib/projects"
import { allResearch } from "@/lib/research"

// One ScholarlyArticle per published paper, so search engines can tie each
// title to its venue and to its author.
const papersLd = allResearch
  .filter((p) => p.href)
  .map((p) => ({
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: p.title,
    url: p.href,
    publisher: p.publisher,
    author: { "@type": "Person", name: "Nishad Wajge", url: "https://www.nishad.page" },
  }))

export const metadata: Metadata = {
  title: "Research · Nishad Wajge",
  description:
    "Exact first-passage likelihoods for neural diffusions, standardized difficulty labels for profiling LLMs, match play as a Markov decision process, and implicit bias in hospital triage.",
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

        {researchProjects.map((p) => (
          <section key={p.id} id={p.id} className="py-12 border-t border-hair scroll-mt-20">
            <ProjectDetail project={p} />
          </section>
        ))}

        <Footer className="mt-12" />

      </div>
    </div>
  )
}
