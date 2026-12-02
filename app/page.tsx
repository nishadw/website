import HeroField from "@/components/HeroField"
import HomeHero from "@/components/HomeHero"

// The home page is the name, one line, and the field. Experience and research
// are a tab away in the masthead; repeating them here only made a CV of it.
export default function HomePage() {
  return <HomeHero field={<HeroField />} />
}
