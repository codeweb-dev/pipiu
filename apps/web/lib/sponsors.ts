import type { SoundId } from "@pipiu/core"
import type { FaqItem } from "./faq"
import { SITE_GITHUB_SPONSORS_URL } from "./site"

/**
 * Centralized sponsorship configuration powering `/sponsor/`, Home `Sponsors.`, and `/docs/` Partners.
 *
 * Manual management (no database, backend, or GitHub API tokens required):
 * 1. To point a tier directly to a verified GitHub Sponsors tier checkout URL, paste it into
 *    that tier's `checkoutUrl` field below (e.g. `https://github.com/sponsors/codeweb-dev/sponsorships?tier_id=...`).
 *    When omitted, buttons link directly to `SPONSOR_CONFIG.profileUrl`.
 * 2. To recognize a real sponsor after receiving explicit permission:
 *    - Append a `SponsorRecord` entry to `sponsors` below with `publicConsent: true` and `active: true`.
 *    - Place any approved monochrome/brand logo or avatar under `apps/web/public/sponsors/` and reference it
 *      via a local `/sponsors/<file>` path (or provide `github` to load their approved GitHub avatar).
 *    - Never list private or anonymous sponsors, and never store tokens or private billing details here.
 *    - Mirror approved Partner and Backer recognition in root `README.md`.
 *
 * Example:
 * {
 *   id: "example-studio",
 *   name: "Example Studio",
 *   tier: "backer",
 *   publicConsent: true,
 *   active: true,
 *   url: "https://example.com/",
 *   github: "example-handle",
 *   tagline: "Tools for thoughtful digital products.",
 *   logo: { src: "/sponsors/example-studio.svg", alt: "Example Studio", width: 96, height: 24 },
 * }
 */

export const SPONSOR_CONFIG = {
  platform: "GitHub Sponsors",
  githubHandle: "codeweb-dev",
  profileUrl: SITE_GITHUB_SPONSORS_URL,
} as const

export type SponsorTierId = "supporter" | "backer" | "partner"

export type SponsorFrequency = "one-time" | "monthly"

export type SponsorLogo = {
  src: string
  alt: string
  width?: number
  height?: number
}

export type SponsorSupportArea = {
  id: string
  soundId: SoundId
  title: string
  description: string
}

export type SponsorTier = {
  id: SponsorTierId
  soundId: SoundId
  name: string
  audience: string
  amountUsd: number
  frequency: SponsorFrequency
  cadence: string
  amountLabel: string
  ctaLabel: string
  summary: string
  perks: readonly string[]
  /**
   * Optional verified GitHub Sponsors tier-specific checkout URL
   * (e.g. "https://github.com/sponsors/codeweb-dev/sponsorships?tier_id=...").
   * When omitted, buttons link directly to `SPONSOR_CONFIG.profileUrl`.
   */
  checkoutUrl?: string
}

export type SponsorRecord = {
  id: string
  name: string
  tier: SponsorTierId
  /** Must be explicitly `true` after receiving the sponsor's permission for public display. */
  publicConsent: boolean
  /** Set `false` for inactive/ended monthly sponsorships to pause public placement without deleting history. */
  active?: boolean
  url?: string
  github?: string
  tagline?: string
  /** Optional approved profile image path (`/sponsors/<file>`) or verified HTTPS URL. */
  avatar?: string
  logo?: SponsorLogo
}

export const sponsorSupportAreas: readonly SponsorSupportArea[] = [
  {
    id: "new-sounds",
    soundId: "sparkle",
    title: "New procedural sounds",
    description: "Original Web Audio cues tuned for everyday UI.",
  },
  {
    id: "frameworks-upkeep",
    soundId: "complete",
    title: "Framework packages",
    description: "Lightweight, SSR-safe adapters across five frameworks.",
  },
  {
    id: "spatial-rd",
    soundId: "bubble",
    title: "Spatial & WAV audio",
    description: "Native HRTF positioning and offline 16-bit WAV export.",
  },
  {
    id: "docs-playground",
    soundId: "send",
    title: "Docs & playground",
    description: "Interactive Playground, sound library, and guides.",
  },
] as const

export const sponsorTiers: readonly SponsorTier[] = [
  {
    id: "supporter",
    soundId: "heart",
    name: "Supporter",
    audience: "Individual",
    amountUsd: 5,
    frequency: "one-time",
    cadence: "One-time",
    amountLabel: "$5 one-time",
    ctaLabel: "Become a Supporter",
    summary: "One-time thank-you for independent sound design and upkeep.",
    perks: ["GitHub profile on Home and Sponsor", "Keeps Pipiu free and MIT-licensed"],
  },
  {
    id: "backer",
    soundId: "sparkle",
    name: "Backer",
    audience: "Studio or indie team",
    amountUsd: 25,
    frequency: "monthly",
    cadence: "Monthly",
    amountLabel: "$25 / mo",
    ctaLabel: "Become a Backer",
    summary: "Monthly support for new presets, spatial audio, and adapters.",
    perks: [
      "Studio card on Home and Sponsor",
      "Listed in repository README",
      "Early previews of upcoming cues",
      "Input on new sounds and adapters",
    ],
  },
  {
    id: "partner",
    soundId: "achievement",
    name: "Partner",
    audience: "Company or organization",
    amountUsd: 100,
    frequency: "monthly",
    cadence: "Monthly",
    amountLabel: "$100 / mo",
    ctaLabel: "Become a Partner",
    summary: "Sustains Pipiu long-term as free web audio infrastructure.",
    perks: [
      "Featured on Home, Docs & Sponsor",
      "Top placement in repository README",
      "Changelog and release note credit",
      "Roadmap input and invoice support",
    ],
  },
] as const

export const sponsorTierLabels: Record<SponsorTierId, string> = {
  supporter: "Supporter",
  backer: "Backer",
  partner: "Partner",
}

export const sponsors: readonly SponsorRecord[] = []

const sponsorTierOrder: Record<SponsorTierId, number> = {
  partner: 0,
  backer: 1,
  supporter: 2,
}

export function getTierById(id: SponsorTierId): SponsorTier {
  const tier = sponsorTiers.find((entry) => entry.id === id)
  if (!tier) {
    throw new Error(`Unknown sponsor tier: ${id}`)
  }
  return tier
}

export function formatTierPriceLabel(tier: SponsorTier): string {
  return tier.frequency === "monthly" ? `$${tier.amountUsd}/month` : `$${tier.amountUsd} one-time`
}

export function getVisibleSponsors(
  records: readonly SponsorRecord[] = sponsors,
  tier?: SponsorTierId,
): readonly SponsorRecord[] {
  return records.filter((record) => {
    if (record.publicConsent !== true) return false
    if (record.active === false) return false
    if (tier !== undefined && record.tier !== tier) return false
    return true
  })
}

export function getOrderedPublicSponsors(
  records: readonly SponsorRecord[] = sponsors,
): readonly SponsorRecord[] {
  return [...getVisibleSponsors(records)].sort(
    (a, b) => sponsorTierOrder[a.tier] - sponsorTierOrder[b.tier],
  )
}

export function getSponsorGithubHandle(sponsor: SponsorRecord): string | undefined {
  if (!sponsor.github) return undefined
  const handle = sponsor.github.replace(/^@/, "").trim()
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(handle)) return undefined
  return handle
}

export function getSponsorGithubUrl(sponsor: SponsorRecord): string | undefined {
  const handle = getSponsorGithubHandle(sponsor)
  return handle ? `https://github.com/${handle}` : undefined
}

export function getSponsorAvatarUrl(sponsor: SponsorRecord, size = 96): string | undefined {
  if (sponsor.avatar) {
    const trimmed = sponsor.avatar.trim()
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
      return trimmed
    }
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol === "https:") {
        return parsed.toString()
      }
    } catch {
      /* Ignore invalid avatar URL and fall through to GitHub avatar when available. */
    }
  }

  const handle = getSponsorGithubHandle(sponsor)
  if (handle) {
    const safeSize = Math.max(32, Math.min(256, Math.round(size)))
    return `https://avatars.githubusercontent.com/${handle}?s=${safeSize}`
  }

  return undefined
}

export function getSponsorInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "?"
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase()
  return `${words[0]![0] ?? ""}${words[words.length - 1]![0] ?? ""}`.toUpperCase()
}

export function getSponsorHref(sponsor: SponsorRecord): string | undefined {
  if (sponsor.url) {
    try {
      const parsed = new URL(sponsor.url)
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.toString()
      }
    } catch {
      return undefined
    }
  }
  return getSponsorGithubUrl(sponsor)
}

export function getTierCheckoutUrl(
  tier: SponsorTier,
  fallbackUrl: string = SPONSOR_CONFIG.profileUrl,
): string {
  if (tier.checkoutUrl) {
    try {
      const parsed = new URL(tier.checkoutUrl)
      if (parsed.protocol === "https:") {
        return parsed.toString()
      }
    } catch {
      return fallbackUrl
    }
  }
  return fallbackUrl
}

export const sponsorFaqItems: readonly FaqItem[] = [
  {
    id: "mit-permanence",
    question: "Does sponsorship affect the MIT license?",
    answer:
      "No. Pipiu's packages and docs stay MIT-licensed and free for everyone, with no paywalled sounds or exports.",
  },
  {
    id: "cadence-and-invoices",
    question: "How does one-time vs. monthly billing work?",
    answer:
      "All tiers run through GitHub Sponsors. Supporter ($5) is one-time; Backer ($25/mo) and Partner ($100/mo) are monthly with GitHub receipts and invoices.",
  },
  {
    id: "recognition-and-anonymity",
    question: "Can I sponsor privately?",
    answer:
      "Yes. Public credit on Home, Sponsor, Docs, and README is strictly opt-in. You can sponsor privately on GitHub anytime.",
  },
  {
    id: "scope-and-terms",
    question: "What does sponsorship cover?",
    answer:
      "Sponsorship funds open-source engineering, sound design, and docs. Code, exported audio, fonts, and brand assets remain under their stated license terms.",
    links: [{ label: "Read License", href: "/license/" }],
  },
] as const
