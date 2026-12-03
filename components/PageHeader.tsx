import type { ReactNode } from "react"

// The top of every inner page: a 36px title and an optional serif lead, the
// two sizes D. E. Shaw opens its pages with.
export default function PageHeader({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <header className="mb-16">
      <h1 className="text-[36px] leading-[1.25] text-ink">{title}</h1>
      {lead && (
        <p className="prose-serif text-[20px] sm:text-[22.75px] leading-[1.25] text-body mt-5 max-w-[46rem]">{lead}</p>
      )}
    </header>
  )
}
