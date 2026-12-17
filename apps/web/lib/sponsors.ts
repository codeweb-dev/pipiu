import type { SoundId } from "pipiu"
import type { FaqItem } from "./faq"

/**
 * Structured sponsorship data powering `/sponsor/`.
 *
 * To add a real sponsor:
 * 1. Append a `SponsorRecord` entry to the `sponsors` array below.
 * 2. Set `tier` to `"supporter"`, `"backer"`, or `"partner"`.
 * 3. Only add verified external `url` values (or leave `url` omitted).
 *
 * Example:
 * {
 *   id: "example-studio",
 *   name: "Example Studio",
 *   tier: "backer",
 *   url: "https://example.com/",
 *   tagline: "Tools for thoughtful digital products.",
 * }
 */

export type SponsorTierId = "supporter" | "backer" | "partner"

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
  cadence: string
  amountLabel?: string
  summary: string
  perks: readonly string[]
  url?: string
}

export type SponsorRecord = {
  id: string
  name: string
  tier: SponsorTierId
  url?: string
  tagline?: string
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
      "Keeping pipiu, @pipiu/react, @pipiu/next, @pipiu/vue, and @pipiu/nuxt lightweight, strictly typed, and SSR-safe.",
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
    cadence: "One-time",
    summary: "Supports ongoing sound design, docs, and maintenance.",
    perks: [
      "Optional name and link in the Supporters strip on the home screen and /sponsor/",
      "Helps keep Pipiu free and MIT-licensed",
    ],
  },
  {
    id: "backer",
    soundId: "sparkle",
    name: "Backer",
    audience: "Studio or indie team",
    cadence: "One-time",
    summary: "Helps fund new sound presets, spatial audio work, and framework adapters.",
    perks: [
      "Card with name, short tagline, and link in the Backers grid on the home screen, /sponsor/, and README.md",
      "Early listening feedback invitations",
    ],
  },
  {
    id: "partner",
    soundId: "achievement",
    name: "Partner",
    audience: "Company or organization",
    cadence: "One-time",
    summary: "Sustains Pipiu long-term as open-source audio infrastructure for the web.",
    perks: [
      "Featured full-width card with name, description, and link at the top of the home screen Sponsors section, /sponsor/, and README.md",
      "Direct input on roadmap priorities and framework integrations",
    ],
  },
] as const

export const sponsorTierLabels: Record<SponsorTierId, string> = {
  supporter: "Supporter",
  backer: "Backer",
  partner: "Partner",
}

export const sponsors: readonly SponsorRecord[] = []

export const sponsorFaqItems: readonly FaqItem[] = [
  {
    id: "mit-permanence",
    question: "Does sponsorship affect Pipiu's open-source license?",
    answer:
      "No. Pipiu's sound library code and technical documentation remain under the MIT License for everyone, and sponsorship never puts core presets, spatial audio, or WAV export behind a paywall.",
  },
  {
    id: "cadence-and-invoices",
    question: "Is sponsorship one-time only, and can companies request an invoice?",
    answer:
      "Yes. All sponsorship tiers are one-time contributions with no recurring subscription. Companies and studios can copy an inquiry note or reach out via X or GitHub if an invoice is needed.",
  },
  {
    id: "recognition-and-anonymity",
    question: "Do sponsors have to be listed publicly?",
    answer:
      "No. Public recognition on the home screen, /sponsor/, and README.md is always optional—you can choose to stay anonymous or share a preferred name, short tagline, and verified link.",
  },
  {
    id: "scope-and-terms",
    question: "What does sponsorship cover vs. brand and asset terms?",
    answer:
      "Sponsorship sustains open-source engineering, procedural sound design, and documentation. Software code, exported audio, self-hosted fonts, and Pipiu's brand and website visual assets remain governed by their separate terms.",
    links: [{ label: "Read License", href: "/license/" }],
  },
] as const

export function buildSponsorInquiryNote(tierName?: string): string {
  const tierClause = tierName ? ` (${tierName} tier)` : ""
  return `Hi Allen — I'd love to make a one-time sponsorship contribution to Pipiu${tierClause} to help keep the open-source UI sound library growing. Let me know the best way to contribute!`
}
