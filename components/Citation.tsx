import { Fragment } from "react"
import { SELF, venueLine, type Paper } from "@/lib/research"

/* The paper as a reference list sets it: authors with Nishad in bold, the
   title as published, venue and year, and a DOI. */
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

    </div>
  )
}
