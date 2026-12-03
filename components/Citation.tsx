import { Fragment } from "react"
import CopyText from "@/components/CopyText"
import { SELF, venueLine, type Paper } from "@/lib/research"

/* The paper as a reference list sets it: authors with Nishad in bold, the
   title as published, venue and year, a DOI, and the BibTeX folded away. */
export default function Citation({ paper }: { paper: Paper }) {
  return (
    <div className="mt-6 pt-5 border-t border-hair text-[14px] leading-[1.5] text-meta max-w-[46rem]">
      {paper.authors ? (
        <p>
          {paper.authors.map((a, i) => (
            <Fragment key={a}>
              {i > 0 && ", "}
              {a === SELF ? <strong className="font-medium text-ink">{a}</strong> : a}
            </Fragment>
          ))}
          .
        </p>
      ) : (
        <p>{paper.status}.</p>
      )}
      {paper.publishedTitle && <p className="prose-serif italic text-[15px] text-body mt-1">{paper.publishedTitle}</p>}
      <p className="mt-1">
        {venueLine(paper)}
        {paper.details && `, ${paper.details}`}
        {paper.doi && (
          <>
            {" · "}
            <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" className="text-accent hover:underline">
              doi:{paper.doi}
            </a>
          </>
        )}
      </p>
      {paper.alsoIn && <p className="mt-1">Also in {paper.alsoIn}</p>}

      {paper.bibtex && (
        <details className="group mt-3">
          <summary className="inline-flex items-center gap-2 cursor-pointer list-none text-accent hover:underline [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-90">›</span>
            BibTeX
          </summary>
          <div className="mt-3 relative">
            <pre className="overflow-x-auto bg-hair/40 p-4 pr-16 text-[12.5px] leading-[1.5] font-mono text-body">{paper.bibtex}</pre>
            <span className="absolute top-3 right-4">
              <CopyText text={paper.bibtex} />
            </span>
          </div>
        </details>
      )}
    </div>
  )
}
