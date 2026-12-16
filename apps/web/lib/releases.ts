import type { SoundId } from "pipiu"

/**
 * Structured release log powering `/releases/`.
 *
 * To publish a new update or release:
 * 1. Prepend a new `ReleaseEntry` object to the `releases` array below (newest first).
 * 2. Use a unique kebab-case `id` (used for `#<id>` anchor links).
 * 3. Set `status` to `"released"`, `"upcoming"`, or `"beta"`.
 * 4. Optionally list `featuredSounds` to let visitors audition updated cues inline.
 * 5. Update `currentWorkspacePackages` if package versions or privacy flags changed.
 */

export type ReleaseStatus = "released" | "upcoming" | "beta"

export type ReleaseChangeKind = "added" | "improved" | "changed" | "fixed" | "removed"

export type ReleaseChange = {
  kind: ReleaseChangeKind
  title: string
  detail: string
  code?: string
}

export type ReleasePackage = {
  name: string
  version: string
  private?: boolean
}

export type ReleaseEntry = {
  id: string
  version: string
  title: string
  date: string
  dateLabel: string
  status: ReleaseStatus
  summary: string
  scopes: readonly string[]
  featuredSounds?: readonly SoundId[]
  changes: readonly ReleaseChange[]
  packages?: readonly ReleasePackage[]
  githubUrl?: string
}

export const releaseStatusLabels: Record<ReleaseStatus, string> = {
  released: "Released",
  upcoming: "Unreleased",
  beta: "Beta",
}

export const releaseChangeKindLabels: Record<ReleaseChangeKind, string> = {
  added: "Added",
  improved: "Improved",
  changed: "Changed",
  fixed: "Fixed",
  removed: "Removed",
}

export const currentWorkspacePackages: readonly ReleasePackage[] = [
  { name: "pipiu", version: "0.1.0", private: true },
  { name: "@pipiu/react", version: "0.1.0", private: true },
  { name: "@pipiu/next", version: "0.1.0", private: true },
  { name: "@pipiu/vue", version: "0.1.0", private: true },
  { name: "@pipiu/nuxt", version: "0.1.0", private: true },
] as const

export const releases: readonly ReleaseEntry[] = [
  {
    id: "asmr-acoustic-upgrade",
    version: "0.1.0 · Unreleased",
    title: "ASMR-inspired 24-sound acoustic upgrade",
    date: "2026-12-17",
    dateLabel: "December 17, 2026",
    status: "upcoming",
    summary:
      "All 24 procedural UI sounds have been re-voiced for a softer, warmer, tactile acoustic signature alongside richer noise coloring, dynamic filter sweeps, and refined spatial room intimacy.",
    scopes: ["Sounds", "Core Engine", "Spatial Audio"],
    featuredSounds: ["click", "pop", "bubble", "sparkle", "success", "achievement"],
    packages: currentWorkspacePackages,
    changes: [
      {
        kind: "improved",
        title: "24 procedural cues re-voiced",
        detail:
          "Tuned every cue with ASMR-inspired tactile articulation, balanced perceived loudness tiers, and updated durations and descriptions while archiving the prior 24 presets internally.",
        code: "packages/core/src/presets/legacy/",
      },
      {
        kind: "added",
        title: "Colored noise and dynamic filter sweeps",
        detail:
          "Extended the zero-dependency synthesis engine with deterministic white, pink, and brown noise coloring, bandpass filtering with configurable Q, time-varying filter sweeps, and multi-step envelope curves.",
        code: "pipiu",
      },
      {
        kind: "improved",
        title: "Spatial room intimacy and reflections",
        detail:
          "Added per-preset spatial room intimacy, warmer distance air absorption, a natural front soundstage azimuth, and restrained stereo early reflections.",
      },
      {
        kind: "changed",
        title: "Deterministic stereo waveform sync",
        detail:
          "Replaced browser-driven waveform extraction with a pure-Node 44.1 kHz stereo renderer synchronized across the waveform cache, website icon timings, and UI cue levels.",
        code: "apps/web/lib/waveforms.json",
      },
    ],
  },
  {
    id: "multi-framework-and-docs",
    version: "Pre-release",
    title: "Multi-framework adapters, redesigned Docs & launch foundations",
    date: "2026-12-16",
    dateLabel: "December 16, 2026",
    status: "upcoming",
    summary:
      "Expanded Pipiu across React, Next.js, Vue, Nuxt, TypeScript, and zero-build browser bundles, paired with structured documentation and a unified monochrome light-mode identity.",
    scopes: ["Frameworks", "Docs", "Website"],
    featuredSounds: ["tap", "toggle-on", "open", "send"],
    changes: [
      {
        kind: "added",
        title: "Framework adapters and standalone bundles",
        detail:
          "Added SSR-safe Next.js, Vue 3, and Nuxt adapters alongside expanded React hooks and components, tree-shakeable single-sound imports, and standalone ESM/IIFE browser bundles.",
        code: "pipiu/sounds/<id>",
      },
      {
        kind: "added",
        title: "Multi-group documentation and launch pages",
        detail:
          "Built the structured developer documentation with live interactive examples, Terms of Use, Privacy Policy, License page, JSON-LD structured data, brand kit, social cards, and llms.txt.",
      },
      {
        kind: "changed",
        title: "Unified typography and sound-first positioning",
        detail:
          "Standardized the interface on Geist 16px Medium with IBM Plex Mono for code in a monochrome light-mode canvas, keeping the 24 animated sound icons internal to the website.",
      },
    ],
  },
  {
    id: "spatial-audio-and-playground",
    version: "Pre-release",
    title: "Native default spatial audio, Playground & 24-sound core",
    date: "2026-12-16",
    dateLabel: "December 16, 2026",
    status: "upcoming",
    summary:
      "Established native Web Audio spatialization by default across live playback and offline 16-bit PCM WAV export, along with the interactive Playground and 24-sound Studio Sampler.",
    scopes: ["Spatial Audio", "Playground", "WAV Export"],
    featuredSounds: ["swipe", "notification", "heart", "complete"],
    changes: [
      {
        kind: "added",
        title: "Default-on HRTF spatial audio",
        detail:
          "Enabled Web Audio HRTF PannerNode spatialization by default with StereoPannerNode and equal-power matrix fallbacks, elevation shelving, and stereo 2-channel offline WAV rendering.",
      },
      {
        kind: "added",
        title: "Interactive Playground and WAV export",
        detail:
          "Added pitch, duration, ADSR envelope, waveform preview, and 2D spatial pad controls with 44.1 kHz and 48 kHz 16-bit PCM WAV export shared with the live scheduler.",
      },
      {
        kind: "added",
        title: "Studio Sampler and Sound Library",
        detail:
          "Launched the 24-sound Studio Sampler and searchable Sound Library organized across Interaction, Feedback, Navigation, Controls, Delight, and Communication.",
      },
    ],
  },
] as const

export function getReleaseScopes(entries: readonly ReleaseEntry[]): string[] {
  const seen = new Set<string>()
  for (const entry of entries) {
    for (const scope of entry.scopes) {
      seen.add(scope)
    }
  }
  return Array.from(seen)
}
