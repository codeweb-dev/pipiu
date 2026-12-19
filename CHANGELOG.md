# Changelog

All notable changes and release milestones in this repository are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the five public sound packages ([`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core), [`@pipiu/react`](https://www.npmjs.com/package/@pipiu/react), [`@pipiu/next`](https://www.npmjs.com/package/@pipiu/next), [`@pipiu/vue`](https://www.npmjs.com/package/@pipiu/vue), and [`@pipiu/nuxt`](https://www.npmjs.com/package/@pipiu/nuxt)) follow [Semantic Versioning](https://semver.org/).

> **Release status:** Version `0.1.0` of all five public sound packages is published and live on npm, and version `0.1.1` is prepared locally (pending owner approval to publish; see [`NPM_RELEASE.md`](NPM_RELEASE.md)). The workspace root, website (`apps/web`), internal UI primitives (`packages/ui`), and internal website animated icons remain private.

## [Unreleased]

### Added

- Added the interactive Pipiu Admin Dashboard Live Demo at `/demo/` (with sub-routes `/demo/projects/`, `/demo/tasks/`, `/demo/team/`, `/demo/inbox/`, and `/demo/settings/`, plus `Demo` / `Live Demo` links in website navigation and footer): a realistic monochrome workspace management app (`Kova`) backed by ephemeral client-side seed state (12 projects, 30 tasks, 8 team members, 15 messages, 10 notifications, activity history, and dynamic charts) integrating all 24 Pipiu procedural sounds with native spatial audio, a global `⌘K` command palette, drag-and-drop Kanban with keyboard parity, and an optional `View implementation` developer showcase drawer.
- Added the shadcn/ui `Dialog` primitive (`Dialog`, `DialogContent`, `DialogHeader`, `DialogBody`, `DialogFooter`, `DialogTitle`, `DialogDescription`, `DialogTrigger`, `DialogClose` with centered and left/right sheet variants) and exported `Popover` and `Slider` in private `@pipiu/ui`.

- Added a compact homepage community row (`HomeCommunityRow`) directly below the introductory description and above the interactive Studio Sampler, featuring `GitHubStarButton` (linking to `https://github.com/codeweb-dev/pipiu` with a cached, static-export-compatible GitHub API star count that omits the count when unavailable) alongside `SponsorAvatarGroup` (overlapping 32px shadcn/ui `Avatar` circles with subtle white rings, four static monochrome skeleton placeholders when no sponsors exist, and a `Become a sponsor` link to `/sponsor/`).
- Added the shadcn/ui `Avatar` primitive (`Avatar`, `AvatarImage`, `AvatarFallback`) in internal `@pipiu/ui` and reusable sponsorship components (`SponsorAvatar`, `SponsorAvatarGroup`, `SponsorPlaceholder`, `PartnerCard`, and `BackerCard`) in `apps/web/components/sponsors/`, backed by centralized opt-in data in `apps/web/lib/sponsors.ts`.
- Integrated the Pipiu launch motion graphic (`apps/web/public/videos/pipiu-launch.mp4`) on the homepage directly below the interactive sound sampler via `HomeLaunchVideo` (continuous muted autoplay loop with no poster or player controller, a centered **Watch with sound** / **Sound on** toggle that restarts playback from `0:00` to the end with audio before returning to muted looping, and playback-aware suppression of Pipiu's global UI interaction sounds while unmuted without altering saved user sound preferences).
- Integrated the official Pipiu GitHub Discussions community (`https://github.com/codeweb-dev/pipiu/discussions`) across the website footer (`Community` under `Connect`), Home feedback routing (routing sound ideas and general feedback to GitHub Discussions and reproducible bugs to GitHub Issues), website developer docs (`Contributing`, `GitHub`, and `Troubleshooting`), `README.md`, `CONTRIBUTING.md`, AI reference guides (`/agents.md`, `/llms.txt`, `/llms-full.txt`), and GitHub issue templates (keeping all five published `v0.1.0` public sound packages untouched).
- Integrated Vercel Web Analytics (`@vercel/analytics/next`) and Vercel Speed Insights (`@vercel/speed-insights/next`) into `apps/web/app/layout.tsx` for production builds (omitted in local development and Vercel preview deployments), keeping all five published `v0.1.0` public sound packages untouched and completely free of analytics or telemetry.

### Changed

- Redesigned the shared responsive website header (`Header` in `apps/web/components/header.tsx`) to stay on a single horizontal row at narrow widths using a container-width breakpoint (`36rem` inner header width): when available width is insufficient for the horizontal links, the header switches to a compact right-aligned shadcn/ui `Popover` navigation menu beside `SoundToggle` with minimalist monochrome icons, 44px touch targets, subtle active-page state, keyboard arrow/Tab/Escape navigation and focus handoff, animated menu-to-close icon swap, and Pipiu `open`, `close`, and `tap` interaction cues while preserving the desktop layout and leaving the Live Demo dashboard header untouched.
- Redesigned the `/sponsor/` `Sponsors.` recognition section (`SponsorShowcase`) while preserving the heading, privacy statement, tier pricing, and checkout links: Partners (`$100/month`) now share the centered `PartnerCard` placeholder and active layout with `DocsPartnerSpotlight`, Backers (`$25/month`) use a responsive grid of compact static `BackerCard` skeleton cards with logo and name slots, and Supporters (`$5 one-time`) replace text `@username` pills with a wrapping 44px circular `SponsorAvatarGroup` (static skeleton placeholders when empty, clickable GitHub avatars with accessible name tooltips when real supporters are listed) paired with a distinct `Become a supporter` button.
- Updated `vercel.json` Content Security Policy (`connect-src` for `https://api.github.com` and `img-src` for `https://avatars.githubusercontent.com` and `https://github.com`) and `docs/DEPLOYMENT.md` to support cached public GitHub star counts and approved GitHub sponsor avatars in static production deployments.
- Redesigned the documentation Partners section (`DocsPartnerSpotlight` in `apps/web/components/docs/docs-partner-spotlight.tsx`) across all `/docs/` pages into a single centered, monochrome skeleton-inspired placeholder card with a static logo slot, `Geist` `16px` Medium (`500`) typography, shadcn/ui `Button` CTA with Pipiu interaction sounds, `$100/month` pricing label, and reusable active-partner rendering powered by `apps/web/lib/sponsors.ts`.
- Updated the website Privacy Policy (`/privacy/`), `SECURITY.md`, `docs/ARCHITECTURE.md`, and `docs/DEPLOYMENT.md` to accurately disclose cookie-free Vercel Web Analytics and Speed Insights on production pages while clarifying that published `@pipiu/*` packages contain zero telemetry.

- Completed a production performance optimization pass across `apps/web`, `packages/ui`, and brand assets (keeping all five published `v0.1.0` public packages untouched):
  - Removed the `motion` (`framer-motion` / `motion-dom` / `motion-utils`) dependency from `@pipiu/ui`, replacing `FrameworkDock` spring drag with a lightweight native Pointer Events + damped spring controller writing `translate3d(...)` directly.
  - Enabled `experimental.optimizePackageImports` for `@pipiu/ui` and `radix-ui` in `apps/web/next.config.ts`, migrated `InfoTooltip` from Radix `Popover` to the root-bundled Radix `Tooltip` primitive, deduplicated `ErrorView` across route boundaries via `React.lazy` and a slim single-icon shell, and converted 11 non-interactive sections and pages to Server Components.
  - Code-split `/docs/` content (`apps/web/lib/docs-loader.ts`), 12 non-intro interactive demos, doc code blocks, `DocsCommandSearch`, and `docs-markdown` export on demand, while keeping static `/docs/<id>.md` endpoints and all AI features intact.
  - Eliminated app-wide preview-state re-renders via a stable `WebAudioBridge` (`useWebAudioActions`, `useIsPreviewPlaying`) in `apps/web/components/providers.tsx`, skipped spatial geometry reads when muted, debounced Playground `localStorage` persistence (`250ms` with `pagehide`/`visibilitychange` flush), added bounded LRU waveform bar caching in `apps/web/lib/offline.ts`, and moved Playground playhead, spatial pad, and waveform playhead animations to composite-only `transform`.
  - Optimized all 24 internal animated SVG icons (`apps/web/components/sound-icons/shell.tsx`) with persistent `<svg>` nodes, zero-reflow rapid restart via `getAnimations({ subtree: true })`, shared `IntersectionObserver` + `visibilitychange` off-screen/background cleanup, and cached `prefers-reduced-motion` checks.
  - Optimized `ScrollBlur` to cache scroll bounds outside scroll events and disable stacked `backdrop-filter` blur layers on mobile/coarse-pointer viewports, removed unnecessary `GeistMono.woff2` `<head>` preloading, added metric-matched `Geist Fallback` and `Geist Mono Fallback` `@font-face` rules, losslessly optimized brand SVGs, and re-encoded monochrome raster favicons/app icons as 8-bit grayscale (`L`/`LA`) PNGs (preserving all five canonical `1200×630` OG/Twitter PNGs untouched).

- Hardened GitHub Actions CI (`.github/workflows/ci.yml`) and workspace build scripts:
  - Scoped workflow triggers to `main` pushes, pull requests, and manual `workflow_dispatch`, added `concurrency` cancellation for superseded runs, added a `15`-minute job timeout, disabled Next.js telemetry in CI, and pinned `cache-dependency-path: pnpm-lock.yaml`.
  - Eliminated duplicate public package builds in CI by composing `pnpm build:packages`, `pnpm docs:check`, `pnpm typecheck:workspace`, `pnpm build:web`, and `pnpm check:exports` with clear named steps.
  - Eliminated a parallel `clean: true` race condition in `packages/core/tsup.config.ts` and expanded `apps/web/scripts/check-exports.ts` to guard `localStorage` and verify all five compiled packages plus key `apps/web/out` static export outputs.
- Completed pre-launch repository cleanup and organization:
  - Moved canonical design tokens (`tokens.json`, `component-tokens.json`) and self-hosted `Geist` and `Geist Mono` font files into `packages/ui/src/tokens/` and `packages/ui/src/fonts/`, removing retired mascot tokens and legacy design handoff prototypes.
  - Updated `apps/web/scripts/generate-brand-assets.py` to generate favicons and app icons only so the redesigned 1200x630 Open Graph and Twitter masters in `brand/` are never overwritten.
  - Removed obsolete legacy development files, phase logs, diagnostic audio tools, archived pre-ASMR presets, unused `@pipiu/ui` primitives and icon re-exports, dead legacy CSS in `apps/web/styles/site.css`, and unused devDependencies.
- Updated Pipiu brand assets and social sharing previews:
  - Replaced `brand/pipiu-wordmark.svg` (`248×108`), `brand/pipiu-logo.svg` (`240×96`), and `brand/pipiu-logo-inverted.svg` (`240×96`) with outlined Geist Semibold (`600`) vector lockups matching the website's inline `<PipiuLogo />`, and updated `README.md` and `brand/BRAND_GUIDELINES.md`.
  - Updated all five `1200×630` social sharing cards (`twitter-image.png`, `og-image.png`, `og-sounds.png`, `og-playground.png`, `og-docs.png`) in `brand/`.
- Prepared the Pipiu website and documentation for official launch following confirmed `v0.1.0` npm publication:
  - Removed all unpublished and release-pending package notices across `/docs/`, `/docs/<id>.md` (Copy Page, View as Markdown, Open in ChatGPT, Open in Claude), Home FAQ, Home Developer snippets, Playground code exports, `/agents.md`, `/llms.txt`, `/llms-full.txt`, `README.md`, and `NPM_RELEASE.md`.
  - Updated No Build Step HTML examples and Playground/Home HTML snippets to use verified live jsDelivr and unpkg CDN URLs (`dist/browser/pipiu.mjs` and `dist/browser/pipiu.global.js`).
  - Added official npm package links across the website footer, Home open-source bar, Docs framework/installation/changelog/GitHub pages, structured data, and AI integration guides, plus dynamic npm version and download badges in `README.md`.
  - Updated repository `packages/*/README.md` files with live CDN URLs and npm links (queued to appear on npmjs.com in a future `0.1.1` patch release).

### Noted for future patch releases

- Consider adding a standard Nuxt Kit `setup()` hook to `pipiuNuxtModule` in `@pipiu/nuxt` for direct `modules: ["@pipiu/nuxt"]` registration alongside the existing `plugins: ["@pipiu/nuxt/plugin"]` and `createPipiuNuxtPlugin()` flows.
- Package-level performance improvements audited for future releases (profile on real mobile devices before altering DSP):
  - `@pipiu/core`: Merge dual `tsup` configs to eliminate duplicated core engine chunks across main and subpath imports; decouple offline `render`/`exportWav` helpers from `defineSound()` for smaller per-sound tree-shaking; cache deterministic noise `AudioBuffer`s per `BaseAudioContext`; cache normalized frozen trajectories and bypass no-op elevation filters when elevation is zero; add `O(1)` `Map` lookup in `getSound()`; consider optional idle `AudioContext` auto-suspend.
  - `@pipiu/react` & `@pipiu/next`: Add an action-only hook (`usePipiuActions`) decoupled from preview state transitions, avoid preview subscriptions in `SoundButton`/`SoundTrigger` and `NextLifecycleBridge`, and avoid eager full-catalog import in `@pipiu/next`.
  - `@pipiu/vue` & `@pipiu/nuxt`: Replace redundant `computed(() => state.value)` wrappers with `readonly(state)` and share adapter internals between `@pipiu/nuxt` and `@pipiu/vue`.

## [0.1.1] - 2026-12-19

Patch release prepared locally across all five public npm sound packages (`@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) following the audio engine reliability and performance audit.

### Fixed

- Fixed concurrent `AudioContext` unlocking by deduplicating pending `resume()` calls behind a shared promise, assigning `pending` before invoking `resume()` to avoid synchronous `statechange` re-entrancy races, and upgrading stalled non-gesture attempts when a trusted user gesture arrives.
- Improved audio recovery after browser interruptions (`suspended`, `"interrupted"`, `closed`, `visibilitychange`, `pagehide`, and bfcache `pageshow`) with lazy listeners removed on `detach()` / `dispose()`, immediate pending-unlock settlement, and no delayed playback of interrupted cues.
- Fixed negative gain ramps in `output.ts` when stopping or rebalancing delayed voices (`delay > 0`) before their scheduled start time, and guarded `source.stop()` calls in `schedule.ts` against repeated or unstarted stops.
- Improved browser compatibility handling across `navigator.userActivation` (`isActive` cold-start guard plus `hasBeenActive` recovery for previously running contexts), legacy `webkitAudioContext` option `TypeError` fallbacks and void `resume()` return values, and unhandled promise rejection prevention on all internal `resume()` and `close()` calls.
- Fixed a potential synchronous `ended` TDZ issue in `runtime.ts` and removed the `await ctx.close()` race window if output setup throws during initialization.

### Added

- Added configurable `"hrtf"` (default), `"stereo"`, and `"off"` spatial audio modes via `Configuration.spatialMode`, `SpatialOptions.mode`, `SpatialMode`, and `data-pipiu-spatial="hrtf" | "stereo" | "off"` in `bindSounds()`, preserving `mode` in `validateSoundOptions()` and skipping element geometry reads in `dom.ts`, `@pipiu/react` (`useSound`), and `@pipiu/next` (`createNextSoundHandler`) when `mode === "off"`.
- Added the 16-case `@pipiu/core` audio engine regression suite in `packages/core/tests/engine.test.mjs` (`pnpm test`).

### Changed

- Improved audio node cleanup and polyphony management with idempotent voice `release()`, master gain ramped to `0` when muted, once-per-context `AudioListener` caching via a `WeakSet`, compensation gain allocation only in spatial branches that use it, and disconnection of partial branch nodes on setup errors.
- Preserved all 24 original sound presets, their sound quality, and offline WAV export at 44.1 kHz and 48 kHz.
- Refreshed all five `packages/*/README.md` files with jsDelivr/unpkg `@pipiu/core@0.1.1` CDN URLs and npmjs.com cross-links, updated `packages/react/src/use-controls.ts` SSR `serverConfig` to include `spatialMode: "hrtf"`, and synced documentation (`docs/API_REFERENCE.md`, `docs/ENGINE.md`, `docs/SPATIAL_AUDIO.md`, `apps/web/public/agents.md`, and website docs source).

## [0.1.0] - 2026-12-17

First official public npm release of Pipiu's five scoped UI sound packages:

- [`@pipiu/core@0.1.0`](https://www.npmjs.com/package/@pipiu/core)
- [`@pipiu/react@0.1.0`](https://www.npmjs.com/package/@pipiu/react)
- [`@pipiu/next@0.1.0`](https://www.npmjs.com/package/@pipiu/next)
- [`@pipiu/vue@0.1.0`](https://www.npmjs.com/package/@pipiu/vue)
- [`@pipiu/nuxt@0.1.0`](https://www.npmjs.com/package/@pipiu/nuxt)

### Added

- **Public npm package distribution (`0.1.0`)**: Published `@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, and `@pipiu/nuxt` to npm under the MIT License with GitHub Sponsors funding metadata (`https://github.com/sponsors/codeweb-dev`), normalized repository URLs, resolved `^0.1.0` semver dependencies/peers, and verified CDN browser bundles on jsDelivr (`https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`, `pipiu.global.js`) and unpkg (`https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`, `pipiu.global.js`). Workspace root, `apps/web`, `packages/ui`, and internal animated icons remain `"private": true`.
- **Core sound engine (`@pipiu/core`)**: Zero-dependency Web Audio synthesizer, `AudioContext` lazy lifecycle with `webkitAudioContext` fallback, bounded voice management (`maxPolyphony`, `maxVoices`, replacement fades), `getAudioSupport()`, `createSoundPlayer()`, tree-shakeable `@pipiu/core/sounds/<id>` entry points, DOM helpers (`attachSound`, `bindSounds`, `spatialFromElement`, `spatialFromInteraction`), and standalone minified browser ESM/IIFE bundles (`dist/browser/pipiu.mjs`, `dist/browser/pipiu.global.js`).
- **24 procedural ASMR-inspired sound presets**: Four original cues per category across `Interaction`, `Feedback`, `Navigation`, `Controls`, `Delight`, and `Communication`, voiced with tactile ASMR-inspired sound design, `white`/`pink`/`brown` noise coloring, `bandpass` filtering (`q`), time-varying filter sweeps, and balanced perceived loudness tiers.
- **Native spatial audio**: Default-on spatial stage using Web Audio `HRTF` `PannerNode`, `StereoPannerNode` and equal-power matrix fallbacks, elevation shelving, distance air filtering, per-preset `room` intimacy, early stereo reflections, and 2-channel stereo offline WAV rendering.
- **Offline WAV export**: Shared scheduler rendering at `44100` Hz and `48000` Hz into 16-bit PCM WAV (`renderSound`, `encodeWav`, `exportWav`).
- **Framework integrations**: SSR-safe `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, and `@pipiu/nuxt` with hydration-safe preferences, route-change audio cleanup, and self-contained TypeScript declarations.
- **Website & developer docs (`apps/web`, private)**: Static Next.js App Router website with 24-sound Studio Sampler (with Play all sequence control), Sound Library, Playground (ADSR, waveform, 2D spatial pad, WAV download, multi-framework code snippets), 25-page Docs with raw `/docs/<id>.md` endpoints and **Copy Page** / **View as Markdown** / **Open in ChatGPT** / **Open in Claude** AI actions, Sponsor page (`/sponsor/`) connected to GitHub Sponsors, Home FAQ (`/#faq`) and Feedback (`/#feedback`) sections, public AI integration guide (`/agents.md`, `/llms.txt`, `/llms-full.txt`), Terms of Use, Privacy Policy, License page, custom 404, `global-error.tsx`, and 24 internal bold rounded monochrome animated SVG icons synchronized to cue durations (`--pi-dur`) used exclusively on the website.
- **Launch & SEO infrastructure**: Environment-driven metadata (`robots.ts`, `sitemap.ts`, `manifest.webmanifest`), JSON-LD structured data (`WebSite`, `SoftwareApplication`, `Person`, `BreadcrumbList`, `FAQPage`), brand kit (`brand/`), deterministic 1200×630 Open Graph / Twitter social cards, `vercel.json` security & cache headers, and `pnpm docs:check` (`tools/docs/sync-reference.ts`) reference validation.

### Changed

- Scoped the core npm package as `@pipiu/core` (updating all adapter dependencies/peers, imports, exports, and docs) so all five public packages share the consistent `@pipiu/*` namespace.
- Replaced `@pipiu/nuxt`'s external `'nuxt'` type import with self-contained structural `PipiuNuxtApp` and `PipiuNuxtPlugin` declarations so published `.d.ts` files compile cleanly in Nuxt 3 and Nuxt 4 TypeScript projects.
- Standardized `@pipiu/ui` primitives and shared `apps/web` composite components with consistent `xs | sm | md | lg` sizing and monochrome variants across all routes.
- Upgraded all 24 procedural sound presets with ASMR-inspired tactile sound design, archiving the previous 24 presets internally in `packages/core/src/presets/legacy/` (excluded from published builds).
- Standardized UI typography on self-hosted `Geist` (`16px`, Medium `500`, Semibold `600`, `1.5` line height) and `IBM Plex Mono` for code, in a monochrome light-mode-only palette without a mascot.

### Removed

- Removed unused `MotionConfig` (`motion/react`) wrapper, legacy mascot/contents components, and earlier `/releases/` and `/blog/` routes.
