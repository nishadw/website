import type { ReactNode } from "react"

// One section title for every page, numbered in the D. E. Shaw manner
// ("2.1 Leadership"): a muted figure, then the label, both at 17px on a
// single hairline, with an optional link held to the right.
export default function SectionHeader({
  label,
  number,
  action,
  className = "",
}: {
  label: string
  number?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex items-baseline justify-between gap-6 border-b border-hair pb-3 mb-2 ${className}`}>
      <h2 className="text-[17px] leading-[1.45] text-ink">
        {number && <span className="text-meta tnum mr-3">{number}</span>}
        {label}
      </h2>
      {action && <span className="text-[14px] text-meta shrink-0">{action}</span>}
    </div>
  )
}
