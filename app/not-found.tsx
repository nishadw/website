import Link from "next/link"

export default function NotFound() {
  return (
    <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-24 pb-32">
      <h1 className="display-caps text-[44px] text-ink mb-4">Not found</h1>
      <p className="text-[19px] text-body mb-8">That page does not exist, or it has moved.</p>
      <Link href="/" className="text-[18px] text-accent hover:underline">
        ← Back to the home page
      </Link>
    </div>
  )
}
