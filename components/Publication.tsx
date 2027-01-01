import { Fragment, type FC } from "react"
import type { Project } from "@/lib/projects"
import { SELF, venueLine, type Paper } from "@/lib/research"
import { FigFirstPassage, FigDifficulty, FigMatchPlay, FigTriage } from "@/components/ProjectFigures"

// Each paper is drawn by its own plate, keyed here so the data files stay free of JSX.
const figures: Record<string, FC> = {
  "first-passage": FigFirstPassage,
  difficulty: FigDifficulty,
  "match-play": FigMatchPlay,
  triage: FigTriage,
}

// The links worth a reader's click; the rest are named in the citation lines.
const SHOWN = ["Paper", "Preprint", "Repository"]

/* One entry in a publication list: the plate, then the paper as a reference
   list sets it, then its links. */
export default function Publication({ paper, project }: { paper: Paper; project: Project }) {
  const Figure = figures[project.id]
  const links = project.links.filter((l) => SHOWN.includes(l.label))

  return (
    <article id={paper.id} className="grid md:grid-cols-[320px_minmax(0,1fr)] gap-x-12 gap-y-4 py-9 border-b border-hair last:border-b-0 scroll-mt-20">
      <div className="min-w-0">{Figure && <Figure />}</div>

      <div className="min-w-0">
        <h3 className="prose-serif text-[21px] leading-[1.3] text-ink">{paper.publishedTitle ?? paper.title}</h3>

        {paper.authors && (
          <p className="mt-1 text-[16px] leading-[1.5] text-body">
            {paper.authors.map((a, i) => (
              <Fragment key={a}>
                {i > 0 && (i === paper.authors!.length - 1 ? (paper.authors!.length > 2 ? ", and " : " and ") : ", ")}
                {a === SELF ? <span className="text-ink font-medium underline underline-offset-4">{a}</span> : a}
              </Fragment>
            ))}
          </p>
        )}

        {paper.lab && <p className="mt-1 text-[16px] leading-[1.5] text-body">{paper.lab}</p>}
        {paper.role && <p className="mt-1 text-[16px] leading-[1.5] text-body">{paper.role}</p>}

        {/* An unpublished paper has no venue; its section heading says so. */}
        {paper.href && (
          <p className="mt-1 text-[16px] leading-[1.5] text-body">
            <em>{venueLine(paper)}</em>
            {paper.details && `, ${paper.details}`}
          </p>
        )}
        {paper.doi && (
          <p className="mt-1 text-[14px] text-meta">
            <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" className="text-accent hover:underline">
              doi:{paper.doi}
            </a>
          </p>
        )}
        {paper.alsoIn && <p className="mt-1 text-[14px] text-meta">Also in {paper.alsoIn}</p>}
        {paper.presented?.map((t) => (
          <p key={t} className="mt-1 text-[14px] text-meta">Presented at {t}</p>
        ))}
        {paper.funding && <p className="mt-1 text-[14px] text-meta">Funded by the {paper.funding}</p>}

        {/* Nothing to click through to yet, so the summary stands in for the paper. */}
        {!paper.href && (
          <p className="mt-3 prose-serif text-[17px] leading-[1.45] text-body max-w-[46rem]">{project.blurb}</p>
        )}

        {links.length > 0 && (
          <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[15px]">
            {links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
