import type { Metadata } from "next"
import GaltonField from "@/components/GaltonField"
import GameTreeField from "@/components/GameTreeField"
import HeroField from "@/components/HeroField"
import MotionToggle from "@/components/MotionToggle"

// A private comparison of the candidate home-page fields. Not linked, not
// indexed; delete once one is chosen.
export const metadata: Metadata = {
  title: "Lab · Nishad Wajge",
  robots: { index: false, follow: false },
}

const options = [
  { key: "A", name: "Diffusion paths", note: "Random walks drift to a ceiling; each crossing leaves a blue mark.", Field: HeroField },
  { key: "B", name: "Galton board", note: "Balls fall through pegs into a bell curve, one coin flip at a time.", Field: GaltonField },
  { key: "C", name: "Game tree", note: "A tree grows a ply at a time; the minimax line lights up in blue.", Field: GameTreeField },
]

export default function LabPage() {
  return (
    <div className="bg-page">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-12 pt-16 flex items-baseline justify-between">
        <h1 className="text-[36px] leading-[1.25] text-ink">Home animation</h1>
        <MotionToggle />
      </div>
      {options.map(({ key, name, note, Field }) => (
        <section key={key} className="relative h-[80svh] min-h-[480px] border-b border-hair overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 h-[60%] md:h-full">
            <Field />
          </div>
          <div className="relative max-w-[1280px] mx-auto px-6 sm:px-12 pt-12">
            <p className="text-[14px] text-meta tnum">{key}</p>
            <h2 className="text-[26px] leading-[1.25] text-ink mt-1">{name}</h2>
            <p className="prose-serif text-[18.5px] text-body mt-2 max-w-[26rem]">{note}</p>
          </div>
        </section>
      ))}
    </div>
  )
}
