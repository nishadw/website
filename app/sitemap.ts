import type { MetadataRoute } from "next"

const SITE = "https://www.nishad.page"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/experience", "/research", "/now"].map((path) => ({
    url: `${SITE}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }))
}
