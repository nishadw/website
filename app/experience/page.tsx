import type { Metadata } from "next"
import Footer from "@/components/Footer"
import PageHeader from "@/components/PageHeader"
import { groupExperience, type ExpEntry } from "@/lib/experience"

export const metadata: Metadata = {
  title: "Experience · Nishad Wajge",
  description:
    "Amazon Smart Vehicles, Amazon Leo, Mercor, General Dynamics Information Technology, Booz Allen Hamilton, and the Internal Revenue Service.",
}

const ROW = "grid md:grid-cols-[13rem_minmax(0,1fr)] gap-x-10"

/* One role: its dates in the left column, level with its title. */
function Role({ exp, first }: { exp: ExpEntry; first: boolean }) {
  return (
    <div id={exp.id} className={`${ROW} scroll-mt-20`}>
      <p className={`text-[14px] leading-[1.45] text-meta tnum md:pt-[5px] ${first ? "" : "mt-8"}`}>{exp.period}</p>
      <div className={first ? "" : "md:mt-8"}>
        <h3 className="text-[20px] leading-[1.3] text-ink">{exp.unit ? `${exp.role} · ${exp.unit}` : exp.role}</h3>
        <ul className="mt-4 space-y-1.5 max-w-[52rem]">
          {exp.points.map((point, i) => (
            <li key={i} className="prose-serif text-[18.5px] leading-[1.45] text-body pl-5 relative">
              <span className="absolute left-0 text-meta" aria-hidden="true">–</span>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/* A ledger: dates in a narrow left column, the employer and its roles in the
   right. Two roles at one employer read as one place, each with its own dates. */
export default function ExperiencePage() {
  const groups = groupExperience()

  return (
    <div className="bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-20 pb-28">
        <PageHeader title="Experience" />

        {groups.map((g) => (
          <section key={g.org} className="py-10 border-t border-hair">
            <div className={ROW}>
              <h2 className="md:col-start-2 text-[26px] leading-[1.25] text-ink mb-5">{g.org}</h2>
            </div>
            {g.roles.map((r, i) => (
              <Role key={r.id} exp={r} first={i === 0} />
            ))}
          </section>
        ))}

        <Footer className="mt-12" />
      </div>
    </div>
  )
}
