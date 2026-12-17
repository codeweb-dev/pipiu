import type { Metadata } from "next"

export const SITE_NAME = "Pipiu"
export const SITE_TAGLINE = "Little sounds. Big feelings."
export const SITE_DEFAULT_TITLE = "Pipiu — Little sounds. Big feelings."
export const SITE_TITLE_TEMPLATE = "%s — Pipiu"
export const SITE_DESCRIPTION =
  "Free, open-source UI sounds with native spatial audio. Preview, customize, and integrate 24 playful sounds into your next project."
export const SITE_CREATOR = "Allen Labrague"
export const SITE_CREATOR_URL = "https://www.madebyallen.fun/"
export const SITE_GITHUB_URL = "https://github.com/codeweb-dev/pipiu"
export const SITE_GITHUB_ISSUES_URL = `${SITE_GITHUB_URL}/issues`
export const SITE_GITHUB_LICENSE_URL = "https://github.com/codeweb-dev/pipiu/blob/main/LICENSE"
export const SITE_GITHUB_SPONSORS_URL = "https://github.com/sponsors/codeweb-dev"
export const SITE_NPM_CORE_URL = "https://www.npmjs.com/package/@pipiu/core"
export const SITE_NPM_REACT_URL = "https://www.npmjs.com/package/@pipiu/react"
export const SITE_NPM_NEXT_URL = "https://www.npmjs.com/package/@pipiu/next"
export const SITE_NPM_VUE_URL = "https://www.npmjs.com/package/@pipiu/vue"
export const SITE_NPM_NUXT_URL = "https://www.npmjs.com/package/@pipiu/nuxt"
export const SITE_CDN_ESM_URL =
  "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs"
export const SITE_CDN_GLOBAL_URL =
  "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js"
export const SITE_X_URL = "https://x.com/a11endev"
export const SITE_X_HANDLE = "@a11endev"
export const SITE_THEME_COLOR = "#FFFFFF"
export const SITE_LOCALE = "en_US"
export const SITE_LANGUAGE = "en"

export function getSiteUrl(): URL | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!raw) return undefined
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return undefined
    const normalized = parsed.toString().replace(/\/+$/, "")
    return new URL(normalized)
  } catch {
    return undefined
  }
}

export function getSponsorUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SPONSOR_URL?.trim()
  if (!raw) return SITE_GITHUB_SPONSORS_URL
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return SITE_GITHUB_SPONSORS_URL
    }
    return parsed.toString()
  } catch {
    return SITE_GITHUB_SPONSORS_URL
  }
}

export function normalizePath(path: string): string {
  if (!path || path === "/") return "/"
  const withLeading = path.startsWith("/") ? path : `/${path}`
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`
}

export function absoluteUrl(path: string): string | undefined {
  const base = getSiteUrl()
  if (!base) return undefined
  return new URL(normalizePath(path), base).toString()
}

export function absoluteAssetUrl(assetPath: string): string {
  const base = getSiteUrl()
  const cleanAsset = assetPath.startsWith("/") ? assetPath : `/${assetPath}`
  if (!base) return cleanAsset
  return new URL(cleanAsset, base).toString()
}

export const AGENTS_GUIDE_PATH = "/agents.md"

export function getAgentsGuideUrl(originFallback?: string): string {
  const configured = getSiteUrl()
  if (configured) {
    return new URL(AGENTS_GUIDE_PATH, configured).toString()
  }
  if (originFallback) {
    try {
      const parsed = new URL(originFallback)
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return new URL(AGENTS_GUIDE_PATH, parsed).toString()
      }
    } catch {
      /* Ignore invalid fallback origin. */
    }
  }
  return AGENTS_GUIDE_PATH
}

export function buildAiIntegrationPrompt(originFallback?: string): string {
  return `Read ${getAgentsGuideUrl(originFallback)} and follow its instructions to install Pipiu and integrate spatial interaction sounds throughout this project.`
}

export function isIndexingEnabled(): boolean {
  if (!getSiteUrl()) return false
  if (process.env.NODE_ENV !== "production") return false
  if (process.env.VERCEL_ENV === "preview") return false
  if (process.env.NEXT_PUBLIC_NOINDEX === "true") return false
  return true
}

export function getVerificationMetadata(): Metadata["verification"] | undefined {
  const google = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim()
  const bing = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim()
  if (!google && !bing) return undefined

  return {
    ...(google ? { google } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  }
}

export function createPageMetadata({
  title,
  description,
  path,
  ogImage = "/og-image.png",
  twitterImage,
  ogAlt = "Pipiu — Little sounds. Big feelings. Free and open-source UI sounds.",
  noIndex = false,
}: {
  title?: string
  description: string
  path: string
  ogImage?: string
  twitterImage?: string
  ogAlt?: string
  noIndex?: boolean
}): Metadata {
  const resolvedTitle = title ? `${title} — ${SITE_NAME}` : SITE_DEFAULT_TITLE
  const canonical = absoluteUrl(path)
  const resolvedOgImage = absoluteAssetUrl(ogImage)
  const resolvedTwitterImage = absoluteAssetUrl(twitterImage ?? ogImage)

  return {
    ...(title ? { title } : { title: { absolute: SITE_DEFAULT_TITLE } }),
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: resolvedTitle,
      description,
      type: "website",
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      ...(canonical ? { url: canonical } : {}),
      images: [
        {
          url: resolvedOgImage,
          width: 1200,
          height: 630,
          alt: ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: SITE_X_HANDLE,
      creator: SITE_X_HANDLE,
      title: resolvedTitle,
      description,
      images: [
        {
          url: resolvedTwitterImage,
          alt: ogAlt,
        },
      ],
    },
  }
}
