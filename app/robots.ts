import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/ingest/", "/lab"] },
    sitemap: "https://www.nishad.page/sitemap.xml",
  }
}
