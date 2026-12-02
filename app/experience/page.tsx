import type { Metadata } from "next"
import Footer from "@/components/Footer"
import PageHeader from "@/components/PageHeader"
import ProjectDetail from "@/components/ProjectDetail"
import { groupExperience, type ExpEntry, type ExpGroup } from "@/lib/experience"
import { projectById } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Experience · Nishad Wajge",
  description:
    "Amazon Smart Vehicles, Amazon Leo, Mercor, General Dynamics Information Technology, Booz Allen Hamilton, and the Internal Revenue Service.",
}

// "2025–2026", or "2024" when every role sits in one year.
function yearSpan(g: ExpGroup) {
  const years = g.roles.flatMap((r) => (r.period.match(/\d{4}/g) ?? []).map(Number))
  const lo = Math.min(...years)
  const hi = Math.max(...years)
  return lo === hi ? String(lo) : `${lo}–${hi}`
}

function Role({ exp }: { exp: ExpEntry }) {
  // Where a role produced a write-up, it sits under the role, folded, so the
  // ledger reads at a glance and the detail is one click away.
  const project = exp.projectId ? projectById(exp.projectId) : undefined

  return (
    <div id={exp.id} className="scroll-mt-20 pt-6 first:pt-0">
      <h3 className="text-[20px] leading-[1.3] text-ink">{exp.unit ? `${exp.role} · ${exp.unit}` : exp.role}</h3>
      <p className="text-[14px] text-meta mt-1">
        <span className="tnum">{exp.period}</span>
        {exp.location && ` · ${exp.location}`}
      </p>

      <ul className="mt-4 space-y-1.5 max-w-[52rem]">
        {exp.points.map((point, i) => (
          <li key={i} className="prose-serif text-[18.5px] leading-[1.45] text-body pl-5 relative">
            <span className="absolute left-0 text-meta" aria-hidden="true">–</span>
            {point}
          </li>
        ))}
      </ul>

      {project && (
        <details className="group mt-5">
          <summary className="inline-flex items-center gap-2 cursor-pointer list-none text-[14px] text-accent hover:underline [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-90">›</span>
            How it works
          </summary>
          <div className="mt-6">
            <ProjectDetail project={project} showContext={false} />
          </div>
        </details>
      )}
    </div>
  )
}

/* A ledger: number and years in a narrow left column, the employer and its
   roles in the right. Two roles at one employer read as one place. */
export default function ExperiencePage() {
  const groups = groupExperience()

  return (
    <div className="bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-20 pb-28">
        <PageHeader title="Experience" />

        {groups.map((g, i) => (
          <section key={g.org} className="py-10 border-t border-hair">
            <div className="grid md:grid-cols-[13rem_minmax(0,1fr)] gap-x-10 gap-y-3">
              <div className="text-[14px] leading-[1.45] text-meta tnum">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3">{yearSpan(g)}</p>
              </div>
              <div>
                <h2 className="text-[26px] leading-[1.25] text-ink mb-5">{g.org}</h2>
                <div className="divide-y divide-hair [&>*]:pb-6 [&>*:last-child]:pb-0">
                  {g.roles.map((r) => (
                    <Role key={r.id} exp={r} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        ))}

        <Footer className="mt-12" />
      </div>
    </div>
  )
}
