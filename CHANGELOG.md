# Changelog

All notable engineering milestones in this repository are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Packages remain `"private": true` at `0.1.0` until owner release authorization.

## [Unreleased]

### Added

- **Core sound engine (`pipiu`)**: Zero-dependency Web Audio synthesizer, `AudioContext` lazy lifecycle with `webkitAudioContext` fallback, bounded voice management (`maxPolyphony`, `maxVoices`, replacement fades), `getAudioSupport()`, `createSoundPlayer()`, DOM helpers (`attachSound`, `bindSounds`, `spatialFromElement`, `spatialFromInteraction`), and standalone browser ESM/IIFE bundles (`pipiu.mjs`, `pipiu.global.js`).
- **24 procedural sound presets**: Four original cues per category across `Interaction`, `Feedback`, `Navigation`, `Controls`, `Delight`, and `Communication`.
- **Native spatial audio**: Default-on spatial stage using Web Audio `HRTF` `PannerNode`, `StereoPannerNode` and equal-power matrix fallbacks, elevation shelving, distance air filtering, early stereo reflections, and 2-channel stereo offline WAV rendering.
- **Offline WAV export**: Shared scheduler rendering at `44100` Hz and `48000` Hz into 16-bit PCM WAV (`renderSound`, `encodeWav`, `exportWav`).
- **Animated icon library (`@pipiu/icons`)**: Extracted all 24 bold rounded monochrome SVG icons, zero-React SVG/string helpers (`@pipiu/icons/svg`), timing synchronization (`getSoundIconDuration`), and standalone CSS animations (`@pipiu/icons/styles.css`).
- **Framework integrations**: `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, and `@pipiu/nuxt` with SSR-safe imports, hydration-safe preferences, and route-change audio cleanup.
- **Website & developer docs (`apps/web`)**: Static Next.js App Router website with 24-sound Studio Sampler, Sound Library, Playground (ADSR, waveform, 2D spatial pad, WAV download, multi-framework code snippets), expanded multi-group Docs, Terms of Use, Privacy Policy, License page, custom 404, and `global-error.tsx`.
- **Launch & SEO infrastructure**: Environment-driven metadata (`robots.ts`, `sitemap.ts`, `manifest.webmanifest`), JSON-LD structured data (`WebSite`, `SoftwareApplication`, `Person`, `BreadcrumbList`), brand kit (`brand/`), deterministic 1200×630 Open Graph / Twitter social cards, `vercel.json` security & cache headers, AI-readable `llms.txt` / `llms-full.txt`, and open-source repository documentation.

### Changed

- Standardized UI typography on self-hosted `Geist` (`16px`, Medium `500`, Semibold `600`, `1.5` line height) and `IBM Plex Mono` for code, in a monochrome light-mode-only palette without a mascot.
- Removed unused `MotionConfig` (`motion/react`) wrapper and legacy mascot/contents components from the web application bundle.
