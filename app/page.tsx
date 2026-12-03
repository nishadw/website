import HeroField from "@/components/HeroField"
import HomeHero from "@/components/HomeHero"

// The home page is the name, one line, and the field. Experience and research
// are a tab away in the masthead.
export default function HomePage() {
  return <HomeHero field={<HeroField />} />
}
