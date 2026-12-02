import type { Metadata } from "next"
import HeroField from "@/components/HeroField"
import HomeHero from "@/components/HomeHero"
import RidgeField from "@/components/fields/RidgeField"
import ScrollField from "@/components/fields/ScrollField"

// A private comparison of candidate home-page fields, each in the real home
// layout. Not linked, not indexed; delete once one is chosen.
export const metadata: Metadata = {
  title: "Lab · Nishad Wajge",
  robots: { index: false, follow: false },
}

const options = [
  { key: "A", name: "Neural SDE fan", field: <HeroField /> },
  { key: "B", name: "Stream: endless random walks", field: <ScrollField variant="stream" /> },
  { key: "C", name: "River: mean-reverting paths", field: <ScrollField variant="river" /> },
  { key: "D", name: "Fokker–Planck ridgelines", field: <RidgeField /> },
]

export default function LabPage() {
  return (
    <>
      {options.map((o) => (
        <div key={o.key} className="border-b border-hair">
          <HomeHero
            field={o.field}
            tag={
              <>
                <span className="text-ink mr-2">{o.key}</span>
                {o.name}
              </>
            }
          />
        </div>
      ))}
    </>
  )
}
