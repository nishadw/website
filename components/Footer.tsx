import { externalLinks } from "@/lib/links"
import CopyEmail from "@/components/CopyEmail"

// Every page ends on a way to get in touch, not just a copyright line.
export default function Footer({ className = "" }: { className?: string }) {
  return (
    <footer
      className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-[17px] text-meta border-t border-hair pt-8 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <CopyEmail />
        {externalLinks.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
            {l.label}
          </a>
        ))}
      </div>
      <span className="tnum">© Nishad Wajge {new Date().getFullYear()}</span>
    </footer>
  )
}
