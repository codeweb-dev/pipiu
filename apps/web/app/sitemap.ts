import type { MetadataRoute } from "next"
import { blogPosts } from "../lib/blog"
import { AGENTS_GUIDE_PATH, absoluteAssetUrl, absoluteUrl, getSiteUrl } from "../lib/site"

export const dynamic = "force-static"

const publicRoutes = [
  { path: "/", changeFrequency: "weekly" as const, priority: 1 },
  { path: "/sounds/", changeFrequency: "weekly" as const, priority: 0.9 },
  { path: "/playground/", changeFrequency: "weekly" as const, priority: 0.9 },
  { path: "/docs/", changeFrequency: "weekly" as const, priority: 0.9 },
  { path: "/releases/", changeFrequency: "weekly" as const, priority: 0.7 },
  { path: "/blog/", changeFrequency: "weekly" as const, priority: 0.8 },
  { path: "/sponsor/", changeFrequency: "monthly" as const, priority: 0.6 },
  { path: "/terms/", changeFrequency: "monthly" as const, priority: 0.4 },
  { path: "/privacy/", changeFrequency: "monthly" as const, priority: 0.4 },
  { path: "/license/", changeFrequency: "monthly" as const, priority: 0.4 },
] as const

export default function sitemap(): MetadataRoute.Sitemap {
  if (!getSiteUrl()) return []

  const lastModified = new Date("2026-12-17T00:00:00.000Z")

  const staticEntries = publicRoutes.flatMap((route) => {
    const url = absoluteUrl(route.path)
    if (!url) return []
    return [
      {
        url,
        lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
      },
    ]
  })

  const blogEntries = blogPosts.flatMap((post) => {
    const url = absoluteUrl(`/blog/${post.slug}/`)
    if (!url) return []
    return [
      {
        url,
        lastModified: new Date(`${post.date}T00:00:00.000Z`),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
    ]
  })

  const agentsGuideUrl = absoluteAssetUrl(AGENTS_GUIDE_PATH)
  const guideEntries = agentsGuideUrl.startsWith("http")
    ? [
        {
          url: agentsGuideUrl,
          lastModified,
          changeFrequency: "weekly" as const,
          priority: 0.8,
        },
      ]
    : []

  return [...staticEntries, ...guideEntries, ...blogEntries]
}
