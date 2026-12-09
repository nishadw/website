"use client"

import { Fragment, useState, type FC } from "react"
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

const BTN =
  "inline-flex items-center h-8 px-3 border border-hair rounded-[3px] text-[13px] tracking-wide uppercase text-body hover:text-ink hover:border-meta"

/* One entry in a publication list: the venue badge over the plate, then the
   paper as a reference list sets it, then the buttons. */
export default function Publication({ paper, project }: { paper: Paper; project: Project }) {
  const [open, setOpen] = useState(false)
  const Figure = figures[project.id]
  const links = [
    ...project.links,
    ...(paper.doi ? [{ label: "DOI", href: `https://doi.org/${paper.doi}` }] : []),
  ]

  return (
    <article id={paper.id} className="grid md:grid-cols-[360px_minmax(0,1fr)] gap-x-14 gap-y-5 py-12 border-t border-hair scroll-mt-20">
      <div className="min-w-0">
        <p className="mb-3 py-1.5 rounded-[3px] bg-accent text-page text-center text-[14px] font-medium tracking-wide">
          {paper.abbr}
        </p>
        {Figure && <Figure />}
      </div>

      <div className="min-w-0">
        <h3 className="prose-serif text-[24px] leading-[1.25] text-ink">{paper.publishedTitle ?? paper.title}</h3>

        <p className="mt-2 text-[16px] leading-[1.5] text-body">
          {paper.authors
            ? paper.authors.map((a, i) => (
                <Fragment key={a}>
                  {i > 0 && (i === paper.authors!.length - 1 ? (paper.authors!.length > 2 ? ", and " : " and ") : ", ")}
                  {a === SELF ? <span className="text-ink font-medium underline underline-offset-4">{a}</span> : a}
                </Fragment>
              ))
            : paper.status}
        </p>

        <p className="mt-1 prose-serif italic text-[17px] leading-[1.45] text-body">
          {venueLine(paper)}
          {paper.details && `, ${paper.details}`}
        </p>
        {paper.alsoIn && <p className="mt-1 text-[14px] text-meta">Also in {paper.alsoIn}</p>}
        {paper.presented?.map((t) => (
          <p key={t} className="mt-1 text-[14px] text-meta">Presented at {t}</p>
        ))}
        {paper.authors && <p className="mt-1 text-[14px] text-meta">{paper.status}</p>}

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={BTN}>
            Abstract
          </button>
          {links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={BTN}>
              {l.label}
            </a>
          ))}
          {project.note && <span className="self-center text-[14px] text-meta ml-1">{project.note}</span>}
        </div>

        {open && (
          <div className="mt-5 max-w-[46rem]">
            <p className="prose-serif text-[18px] leading-[1.45] text-body">{project.blurb}</p>
            <p className="mt-3 text-[14px] text-meta">{project.keywords.join(" · ")}</p>
          </div>
        )}
      </div>
    </article>
  )
}
