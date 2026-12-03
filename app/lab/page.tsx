import type { Metadata } from "next"
import HeroField from "@/components/HeroField"
import HomeHero from "@/components/HomeHero"
import DenoiseField from "@/components/fields/DenoiseField"
import FlowField from "@/components/fields/FlowField"
import LangevinField from "@/components/fields/LangevinField"
import ScrollField from "@/components/fields/ScrollField"

// A private comparison of candidate home-page fields, each in the real home
// layout. Not linked, not indexed; delete once one is chosen.
export const metadata: Metadata = {
  title: "Lab · Nishad Wajge",
  robots: { index: false, follow: false },
}

const options = [
  { key: "A", name: "Neural SDE fan", field: <HeroField /> },
  { key: "C", name: "River: mean-reverting paths", field: <ScrollField variant="river" /> },
  { key: "E", name: "Learned flow field", field: <FlowField /> },
  { key: "F", name: "Langevin descent on a loss landscape", field: <LangevinField /> },
  { key: "G", name: "Diffusion model: noise to shape and back", field: <DenoiseField /> },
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
