import HomeHero from "@/components/HomeHero"
import SdeLiveField from "@/components/fields/SdeLiveField"

// The home page is the name, one line, and the field: the drawdown paper,
// running. Experience and research are a tab away in the masthead.
export default function HomePage() {
  return <HomeHero field={<SdeLiveField />} />
}
