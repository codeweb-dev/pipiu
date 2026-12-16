# Changelog

All notable engineering milestones in this repository are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Packages remain `"private": true` at `0.1.0` until owner release authorization.

## [Unreleased]

### Added

- **Core sound engine (`pipiu`)**: Zero-dependency Web Audio synthesizer, `AudioContext` lazy lifecycle with `webkitAudioContext` fallback, bounded voice management (`maxPolyphony`, `maxVoices`, replacement fades), `getAudioSupport()`, `createSoundPlayer()`, DOM helpers (`attachSound`, `bindSounds`, `spatialFromElement`, `spatialFromInteraction`), and standalone browser ESM/IIFE bundles (`pipiu.mjs`, `pipiu.global.js`).
- **24 procedural sound presets**: Four original cues per category across `Interaction`, `Feedback`, `Navigation`, `Controls`, `Delight`, and `Communication`.
- **Native spatial audio**: Default-on spatial stage using Web Audio `HRTF` `PannerNode`, `StereoPannerNode` and equal-power matrix fallbacks, elevation shelving, distance air filtering, early stereo reflections, and 2-channel stereo offline WAV rendering.
- **Offline WAV export**: Shared scheduler rendering at `44100` Hz and `48000` Hz into 16-bit PCM WAV (`renderSound`, `encodeWav`, `exportWav`).
- **Website sound-sync visual demos (`apps/web`)**: 24 internal bold rounded monochrome animated SVG icons synchronized to cue durations (`--pi-dur`) used exclusively on the Pipiu website to demonstrate each sound.
- **Framework integrations**: `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, and `@pipiu/nuxt` with SSR-safe imports, hydration-safe preferences, and route-change audio cleanup.
- **Website & developer docs (`apps/web`)**: Static Next.js App Router website with 24-sound Studio Sampler, Sound Library, Playground (ADSR, waveform, 2D spatial pad, WAV download, multi-framework code snippets), expanded multi-group Docs, Terms of Use, Privacy Policy, License page, custom 404, and `global-error.tsx`.
- **Launch & SEO infrastructure**: Environment-driven metadata (`robots.ts`, `sitemap.ts`, `manifest.webmanifest`), JSON-LD structured data (`WebSite`, `SoftwareApplication`, `Person`, `BreadcrumbList`), brand kit (`brand/`), deterministic 1200×630 Open Graph / Twitter social cards, `vercel.json` security & cache headers, AI-readable `llms.txt` / `llms-full.txt`, and open-source repository documentation.
- **Releases page (`/releases/`)**: Dedicated monochrome release notes page backed by `apps/web/lib/releases.ts` with area filters, workspace package status table, copyable anchor links, and inline sound cue auditions.
- **Blog index & articles (`/blog/`, `/blog/<slug>/`)**: Static monochrome blog backed by `apps/web/lib/blog.ts` with topic filtering, article metadata (`BlogPosting` JSON-LD and `article` Open Graph metadata), interactive live sound cue auditions, copyable code cards, and sitemap integration.
- **Home screen FAQ section (`/#faq`)**: Monochrome sound-integrated collapsible FAQ backed by `apps/web/lib/faq.ts` and `FAQPage` JSON-LD structured data.

### Changed

- Upgraded all 24 procedural sound presets with ASMR-inspired tactile sound design, balanced perceived loudness tiers, updated durations/descriptions, synchronized waveform cache (`apps/web/lib/waveforms.json`), icon animation timings, and website UI cue levels, while archiving the previous 24 presets internally in `packages/core/src/presets/legacy/`.
- Enhanced the core synthesizer (`pipiu`) with `white`/`pink`/`brown` noise synthesis, `bandpass` filtering (`q`), time-varying filter sweeps, smoother multi-step envelope interpolation, and per-preset spatial `room` intimacy with restrained stereo reflections.
- Standardized UI typography on self-hosted `Geist` (`16px`, Medium `500`, Semibold `600`, `1.5` line height) and `IBM Plex Mono` for code, in a monochrome light-mode-only palette without a mascot.
- Removed unused `MotionConfig` (`motion/react`) wrapper and legacy mascot/contents components from the web application bundle.
- Removed `Releases` and `Blog` from the main header navigation to keep it on a single row and surfaced them in a new `Releases & blog.` section on the home page (`apps/web/components/home-updates.tsx`).
