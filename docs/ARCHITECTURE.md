# Workspace architecture

Pipiu is a pnpm monorepo containing five publishable sound library packages (`0.1.1`), a private internal UI package, and a statically exported Next.js website. See [README.md](../README.md) for installation and development commands.

| Workspace                         | Responsibility                                                                                                                               |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core` · `@pipiu/core`   | Zero-dependency procedural sound engine, 24 sound presets, native HRTF spatializer, DOM helpers, WAV export, and standalone browser bundles. |
| `packages/react` · `@pipiu/react` | React 18/19 `PipiuProvider`, `usePipiu`, `useSound`, `usePipiuControls`, `SoundButton`, and `SoundTrigger`.                                  |
| `packages/next` · `@pipiu/next`   | SSR-safe Next.js App Router and Pages Router providers with route-change audio cleanup.                                                      |
| `packages/vue` · `@pipiu/vue`     | Vue 3 `PipiuPlugin`, composables, `SoundButton`, and `v-sound` directive.                                                                    |
| `packages/nuxt` · `@pipiu/nuxt`   | SSR-safe Nuxt 3/4 plugin, module, composables, `SoundButton`, and `v-sound` directive.                                                       |
| `packages/ui` · `@pipiu/ui`       | Private internal UI primitives, canonical design tokens (`src/tokens/`), self-hosted fonts (`src/fonts/`), and generated CSS tokens.         |
| `apps/web` · `@pipiu/web`         | Statically exported Next.js website (`output: "export"`), documentation, Playground, and private internal `sound-icons/`.                    |
| `tools/docs`                      | Documentation sync validator (`pnpm docs:check`) verifying sound catalog, package metadata, and exported symbols across reference docs.      |

The workspace targets Node.js `22.18+` and pins `pnpm@12.29.0` with strict TypeScript (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`). All five public packages build to ESM and `.d.ts` via `tsup` and are checked for SSR-safe Node imports by `apps/web/scripts/check-exports.ts` during `pnpm build`.

## Design tokens and asset preparation

[`apps/web/scripts/prepare.ts`](../apps/web/scripts/prepare.ts) runs before local development and production builds:

- Generates `packages/ui/src/tokens/generated.css` from [`packages/ui/src/tokens/tokens.json`](../packages/ui/src/tokens/tokens.json) and [`packages/ui/src/tokens/component-tokens.json`](../packages/ui/src/tokens/component-tokens.json).
- Generates static raw Markdown documentation endpoints (`apps/web/public/docs/<id>.md`) from the typed documentation source in `apps/web/lib/docs-content.ts`.
- Syncs self-hosted `Geist` and `Geist Mono` webfonts (`WOFF2` + `SIL OFL 1.1` notices) from `packages/ui/src/fonts/` into `apps/web/public/fonts/`.
- Syncs canonical brand SVGs, favicons, PWA icons, and 1200x630 Open Graph / Twitter social cards from `brand/` into `apps/web/public/`.

The website operates exclusively in light mode (`color-scheme: only light`) with Geist `16px` Medium `500` (`600` for headings and emphasis) and `Geist Mono` for code.

## Static routes

All routes use trailing slashes (`trailingSlash: true`) for static directory indexes:

| Route               | Purpose                                                                                                                                                                                                                                                                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                 | Intro with compact community row (`GitHubStarButton` with cached public GitHub stars and `SponsorAvatarGroup`), 24-sound Studio Sampler with Play all sequence, pitch comparison, autoplaying muted launch motion graphic (`HomeLaunchVideo`) with centered sound toggle, feature showcase, framework dock, AI integration prompt, Sponsors, and FAQ |
| `/sounds/`          | Searchable, filterable Sound Library with list and grid layouts, waveforms, copyable snippets, Playground deep links, and WAV downloads                                                                                                                                                                                                              |
| `/playground/`      | Interactive sound editor with ADSR, pitch, duration, waveform override, 2D spatial pad, live waveform rendering, code tabs, and WAV export                                                                                                                                                                                                           |
| `/demo/`            | Interactive monochrome workspace admin dashboard Live Demo (`Overview`, `Projects`, `Tasks`, `Team`, `Inbox`, `Settings`) with ephemeral in-memory seed state, all 24 Pipiu sounds with native spatial audio, drag-and-drop Kanban, command palette, and discreet developer implementation drawer                                                    |
| `/demo/`            | Interactive monochrome workspace admin dashboard Live Demo (`Overview`, `Projects`, `Tasks`, `Team`, `Inbox`, `Settings`) with ephemeral in-memory seed state, all 24 Pipiu sounds with native spatial audio, drag-and-drop Kanban, command palette, and discreet developer implementation drawer                                                    |
| `/docs/`            | 26-page developer documentation with Command search (`Cmd+K` / `Ctrl+K`), package manager tabs, interactive demos, and Markdown/AI actions                                                                                                                                                                                                           |
| `/sponsor/`         | Sponsorship tiers (`Supporter`, `Backer`, `Partner`), opt-in recognition showcase (`PartnerCard`, `BackerCard`, and circular `SponsorAvatarGroup` with accessible tooltips), and GitHub Sponsors links                                                                                                                                               |
| `/terms/`           | Terms of Use                                                                                                                                                                                                                                                                                                                                         |
| `/privacy/`         | Privacy Policy detailing Vercel Web Analytics, Speed Insights, browser `localStorage` keys, local audio synthesis, and telemetry-free packages                                                                                                                                                                                                       |
| `/license/`         | Licensing breakdown across MIT code, exported audio, SIL OFL 1.1 fonts, and brand assets                                                                                                                                                                                                                                                             |
| `/agents.md`        | Public Markdown guide for external developers and AI coding agents                                                                                                                                                                                                                                                                                   |
| `/llms.txt`         | Concise AI index of Pipiu packages, routes, and `/docs/<id>.md` endpoints                                                                                                                                                                                                                                                                            |
| `/llms-full.txt`    | Full plain-text AI reference across all 24 sounds and framework adapters                                                                                                                                                                                                                                                                             |
| `/docs/<pageId>.md` | Deterministic raw Markdown export for each documentation page                                                                                                                                                                                                                                                                                        |

## Audio lifecycle and preferences

The root layout mounts a single `PipiuProvider` (`@pipiu/react`) owning one core engine instance. Audio never initializes on module import, SSR, hydration, or route navigation; an `AudioContext` is created only inside an explicit user gesture.

- **Preview isolation:** Navigation stops active and pending previews while retaining the context. Website UI cues (`useUiSound`) play through `playCue` with cooldowns and never interrupt Sound Library or Playground auditions. While the homepage launch video (`HomeLaunchVideo`) is playing with sound on, `WebAudioBridge` suppresses global UI interaction cues without mutating saved user preferences and restores normal sound behavior when muted, finished, or unmounted.
- **Browser-local preferences:** `localStorage` stores only three keys: `pipiu-preview` (mute and listening volume), `pipiu-playground` (per-sound validated parameter overrides), and `pipiu-package-manager` (`npm`, `pnpm`, `yarn`, or `bun`). Listening controls stay separate from recipe gain and exported WAV audio.
- **Static waveform cache:** Default waveform peaks are precomputed in pure Node via `pnpm waveforms` (`apps/web/scripts/waveforms.ts`) and stored in `apps/web/lib/waveforms.json` so default waveforms render without allocating Web Audio contexts. Playground edits debounce silent offline renders and cache up to eight buffers in memory for instant WAV downloads.
- **Website observability (`apps/web` only):** The root layout (`apps/web/app/layout.tsx`) mounts `@vercel/analytics/next` and `@vercel/speed-insights/next` outside `Providers` on production builds (omitted when `NODE_ENV !== "production"` or `VERCEL_ENV === "preview"`). All five published `@pipiu/*` audio packages remain strictly free of analytics and telemetry.
