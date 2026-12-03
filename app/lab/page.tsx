import type { Metadata } from "next"
import HeroField from "@/components/HeroField"
import HomeHero from "@/components/HomeHero"
import SdeLiveField from "@/components/fields/SdeLiveField"
import WorkDenoiseField from "@/components/fields/WorkDenoiseField"

// A private comparison of candidate home-page fields, each in the real home
// layout. Not linked, not indexed; delete once one is chosen.
export const metadata: Metadata = {
  title: "Lab · Nishad Wajge",
  robots: { index: false, follow: false },
}

const options = [
  { key: "A", name: "Neural SDE fan (current)", field: <HeroField /> },
  { key: "H", name: "Diffusion model drawing the work", field: <WorkDenoiseField /> },
  { key: "I", name: "Neural SDE, live: drawdown and first-passage density", field: <SdeLiveField /> },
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
