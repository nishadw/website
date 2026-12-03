import Link from "next/link"

export default function NotFound() {
  return (
    <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-24 pb-32">
      <h1 className="text-[36px] leading-[1.25] text-ink mb-4">Not found</h1>
      <p className="prose-serif text-[20px] text-body mb-8">That page does not exist, or it has moved.</p>
      <Link href="/" className="text-[16px] text-accent hover:underline">
        ← Back to the home page
      </Link>
    </div>
  )
}
