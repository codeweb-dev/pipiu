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
 *    - Place any approved monochrome/brand logo under `apps/web/public/sponsors/` and reference it
 *      via a local `/sponsors/<file>` path.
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
  logo?: SponsorLogo
}

export const sponsorSupportAreas: readonly SponsorSupportArea[] = [
  {
    id: "new-sounds",
    soundId: "sparkle",
    title: "New procedural sounds",
    description:
      "Designing, tuning, and verifying original Web Audio cues for everyday product interactions.",
  },
  {
    id: "frameworks-upkeep",
    soundId: "complete",
    title: "Framework & browser upkeep",
    description:
      "Keeping @pipiu/core, @pipiu/react, @pipiu/next, @pipiu/vue, and @pipiu/nuxt lightweight, strictly typed, and SSR-safe.",
  },
  {
    id: "spatial-rd",
    soundId: "bubble",
    title: "Spatial & acoustic R&D",
    description:
      "Refining native HRTF panning, distance air filtering, room intimacy, and offline 16-bit PCM WAV export.",
  },
  {
    id: "docs-playground",
    soundId: "send",
    title: "Docs, playground & hosting",
    description:
      "Maintaining the interactive Playground, Sound Library, AI-ready documentation, and static website infrastructure.",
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
    ctaLabel: "Sponsor as Supporter",
    summary: "A quick one-time thank-you that helps fund sound design, docs, and upkeep.",
    perks: [
      "GitHub profile linked in the Supporters strip on the home screen and /sponsor/",
      "Helps keep Pipiu free, zero-tracking, and MIT-licensed",
    ],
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
    ctaLabel: "Sponsor as Backer",
    summary:
      "Ongoing support for new sound presets, spatial audio refinements, and framework adapters.",
    perks: [
      "Compact card with name, short tagline, and link in the Backers grid on the home screen and /sponsor/",
      "Name and link listed in the repository README.md",
      "Early listening previews for upcoming cues and acoustic updates",
      "Weigh in on new sound ideas and framework improvements",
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
    ctaLabel: "Sponsor as Partner",
    summary: "Sustains Pipiu long-term as free, open-source UI audio infrastructure for the web.",
    perks: [
      "Large featured full-width card with name, description, and link at the top of the home screen Sponsors section and /sponsor/",
      "Featured Partner spotlight in Documentation (/docs/) and top placement in README.md",
      "Shoutout in major changelog and release notes while active",
      "Direct input on roadmap priorities, framework integrations, and invoice support",
    ],
  },
] as const

export const sponsorTierLabels: Record<SponsorTierId, string> = {
  supporter: "Supporter",
  backer: "Backer",
  partner: "Partner",
}

export const sponsors: readonly SponsorRecord[] = []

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
  if (sponsor.github) {
    const handle = sponsor.github.replace(/^@/, "").trim()
    if (/^[a-zA-Z0-9-]+$/.test(handle)) {
      return `https://github.com/${handle}`
    }
  }
  return undefined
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
    question: "Does sponsorship affect Pipiu's open-source license?",
    answer:
      "No. Pipiu's sound library code and technical documentation remain under the MIT License for everyone, and sponsorship never puts core presets, spatial audio, or WAV export behind a paywall.",
  },
  {
    id: "cadence-and-invoices",
    question: "Which tiers are one-time vs. monthly, and how does billing work?",
    answer:
      "All tiers run through GitHub Sponsors (github.com/sponsors/codeweb-dev). Supporter ($5) is a one-time contribution with no recurring charge, while Backer ($25/mo) and Partner ($100/mo) are monthly tiers that keep your home-screen and docs placements active. Organizations can use GitHub Sponsors billing and receipts or reach out on X or GitHub.",
  },
  {
    id: "recognition-and-anonymity",
    question: "Do sponsors have to be listed publicly?",
    answer:
      "No. Public recognition on the home screen, /sponsor/, /docs/ (Partners), and README.md is strictly opt-in. Names, logos, and links are only shown with explicit permission, and you can choose to sponsor privately on GitHub Sponsors at any time.",
  },
  {
    id: "scope-and-terms",
    question: "What does sponsorship cover vs. brand and asset terms?",
    answer:
      "Sponsorship sustains open-source engineering, procedural sound design, and documentation. Software code, exported audio, self-hosted fonts, and Pipiu's brand and website visual assets remain governed by their separate terms.",
    links: [{ label: "Read License", href: "/license/" }],
  },
] as const
