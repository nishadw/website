import type { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/Footer"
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
    <div className="min-h-screen bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-16 pb-28">

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(papersLd) }} />

        <div className="mb-14 pb-7 border-b border-ink">
          <h1 className="display-caps text-[44px] text-ink">Research</h1>
          <p className="text-[19px] text-body leading-relaxed mt-4">
            Papers and independent work on stochastic processes, game theory, and how models are
            evaluated. Each diagram walks through the problem, the method, and the result. Work done
            inside a role is written up under that role on{" "}
            <Link href="/experience" className="text-accent hover:underline">
              Experience
            </Link>
            .
          </p>
        </div>

        {researchProjects.map((p) => (
          <section key={p.id} id={p.id} className="py-11 border-b border-hair scroll-mt-20">
            <ProjectDetail project={p} />
          </section>
        ))}

        <Footer className="mt-10" />

      </div>
    </div>
  )
}
