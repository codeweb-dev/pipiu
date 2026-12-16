import type { MetadataRoute } from "next"
import { absoluteUrl, getSiteUrl, isIndexingEnabled } from "../lib/site"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl()
  if (!isIndexingEnabled() || !siteUrl) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    }
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/_next/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteUrl.origin,
  }
}
