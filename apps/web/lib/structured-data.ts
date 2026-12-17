import type { BlogPost } from "./blog"
import type { FaqItem } from "./faq"
import {
  SITE_CREATOR,
  SITE_CREATOR_URL,
  SITE_DESCRIPTION,
  SITE_GITHUB_LICENSE_URL,
  SITE_GITHUB_URL,
  SITE_LANGUAGE,
  SITE_NAME,
  SITE_X_URL,
  absoluteUrl,
  getSiteUrl,
} from "./site"

export type JsonLdObject = Record<string, unknown>

export function buildRootJsonLd(): JsonLdObject {
  const siteUrl = getSiteUrl()
  const baseUrl = siteUrl ? `${siteUrl.origin}/` : undefined
  const creatorId = baseUrl ? `${baseUrl}#creator` : "#creator"

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": creatorId,
        name: SITE_CREATOR,
        url: SITE_CREATOR_URL,
        sameAs: [SITE_X_URL, SITE_GITHUB_URL],
      },
      {
        "@type": "WebSite",
        ...(baseUrl ? { "@id": `${baseUrl}#website`, url: baseUrl } : {}),
        name: SITE_NAME,
        alternateName: "Pipiu UI Sound Library",
        description: SITE_DESCRIPTION,
        inLanguage: SITE_LANGUAGE,
        author: { "@id": creatorId },
        creator: { "@id": creatorId },
      },
      {
        "@type": "SoftwareApplication",
        ...(baseUrl ? { "@id": `${baseUrl}#software`, url: baseUrl } : {}),
        name: SITE_NAME,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web Browser",
        softwareVersion: "0.1.0",
        description: SITE_DESCRIPTION,
        inLanguage: SITE_LANGUAGE,
        isAccessibleForFree: true,
        license: SITE_GITHUB_LICENSE_URL,
        codeRepository: SITE_GITHUB_URL,
        author: { "@id": creatorId },
        creator: { "@id": creatorId },
        featureList: [
          "24 procedurally synthesized UI sounds",
          "Native Web Audio HRTF spatial audio with stereo fallback",
          "Interactive pitch, duration, envelope, and 2D spatial customization",
          "Offline 16-bit PCM WAV export at 44.1 kHz and 48 kHz",
          "Integrations for React, Next.js, Vue, Nuxt, JavaScript, TypeScript, and plain HTML",
        ],
      },
    ],
  }
}

export function buildBreadcrumbJsonLd(
  items: readonly { name: string; path: string }[],
): JsonLdObject | null {
  const siteUrl = getSiteUrl()
  if (!siteUrl) return null

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function buildBlogPostingJsonLd(post: BlogPost): JsonLdObject | null {
  const siteUrl = getSiteUrl()
  if (!siteUrl) return null

  const baseUrl = `${siteUrl.origin}/`
  const creatorId = `${baseUrl}#creator`
  const postUrl = absoluteUrl(`/blog/${post.slug}/`)
  const publishedIso = `${post.date}T00:00:00.000Z`

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: publishedIso,
    dateModified: publishedIso,
    inLanguage: SITE_LANGUAGE,
    ...(postUrl ? { url: postUrl, mainEntityOfPage: postUrl } : {}),
    author: { "@id": creatorId },
    publisher: { "@id": creatorId },
    isPartOf: { "@id": `${baseUrl}#website` },
    keywords: [post.topic, "Pipiu", "UI sounds"],
  }
}

export function buildFaqJsonLd(items: readonly FaqItem[], anchorPath = "/#faq"): JsonLdObject {
  const siteUrl = getSiteUrl()
  const normalizedAnchor = anchorPath.startsWith("/") ? anchorPath : `/${anchorPath}`
  const faqUrl = siteUrl ? `${siteUrl.origin}${normalizedAnchor}` : undefined

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(faqUrl ? { "@id": faqUrl, url: faqUrl } : {}),
    inLanguage: SITE_LANGUAGE,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  }
}
