import type { Metadata } from "next"
import Footer from "@/components/Footer"
import PageHeader from "@/components/PageHeader"
import ProjectDetail from "@/components/ProjectDetail"
import { allExperience, expName, type ExpEntry } from "@/lib/experience"
import { projectById } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Experience · Nishad Wajge",
  description:
    "Amazon Lab126, Amazon Leo, General Dynamics Information Technology, Booz Allen Hamilton, and the Internal Revenue Service.",
}

/* A ledger: the particulars (number, dates, place) in a narrow left column,
   the work in the right. The left column is what a skimmer reads. */
function ExperienceEntry({ exp, n }: { exp: ExpEntry; n: number }) {
  // Where a role produced a write-up, it sits under the role rather than
  // standing elsewhere as a second entry with the same contents.
  const project = exp.projectId ? projectById(exp.projectId) : undefined

  return (
    <section id={exp.id} className="py-10 border-t border-hair scroll-mt-20">
      <div className="grid md:grid-cols-[13rem_minmax(0,1fr)] gap-x-10 gap-y-3">
        <div className="text-[14px] leading-[1.45] text-meta">
          <span className="tnum">{String(n).padStart(2, "0")}</span>
          <p className="tnum mt-3">{exp.period}</p>
          {exp.location && <p>{exp.location}</p>}
        </div>

        <div>
          <h2 className="text-[26px] leading-[1.25] text-ink">{expName(exp)}</h2>
          <p className="text-[17px] text-meta mt-1">{exp.role}</p>

          <ul className="mt-5 space-y-3 max-w-[46rem]">
            {exp.points.map((point, i) => (
              <li key={i} className="prose-serif text-[18.5px] leading-[1.45] text-body pl-5 relative">
                <span className="absolute left-0 text-meta" aria-hidden="true">–</span>
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {project && (
        <div className="mt-10 md:ml-[calc(13rem+2.5rem)]">
          <p className="text-[14px] text-meta mb-5">How it works</p>
          <ProjectDetail project={project} showContext={false} />
        </div>
      )}
    </section>
  )
}

export default function ExperiencePage() {
  return (
    <div className="bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-20 pb-28">
        <PageHeader title="Experience" />

        {allExperience.map((exp, i) => (
          <ExperienceEntry key={exp.id} exp={exp} n={i + 1} />
        ))}

        <Footer className="mt-12" />
      </div>
    </div>
  )
}
