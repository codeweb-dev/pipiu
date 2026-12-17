# Pipiu — Production Readiness Report

**Date:** 2026-12-17  
**Project:** Pipiu (`Little sounds. Big feelings.`)  
**Creator:** Allen Labrague  
**Repository:** https://github.com/codeweb-dev/pipiu  
**Sponsors:** https://github.com/sponsors/codeweb-dev

---

## Status Classification Key

- **Published & verified** — Live on npm / CDN and confirmed directly via registry and HTTP headers.
- **Implemented** — Created or updated in the repository and checked via static verification.
- **Already existing** — Present in the repository prior to launch preparation and preserved intact.
- **Requires configuration** — Behavior depends on environment variables or external platform setup at deploy time.
- **Requires owner approval** — Blocked on explicit owner sign-off (deployment, git tagging/pushing, optional legal wording confirmation).
- **Not verified** — Runtime, browser, audio, visual, accessibility, or Lighthouse testing intentionally not executed per owner instruction.

---

## 1. Executive Summary

All five public Pipiu npm packages (`@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) are **published and confirmed live on npm at version `0.1.0`**, and browser-compatible CDN bundles (`jsDelivr` and `unpkg`) are verified live (`HTTP 200`).

The Pipiu website (`apps/web`), documentation (`/docs/` and `/docs/<id>.md`), AI integration guides (`/agents.md`, `/llms.txt`, `/llms-full.txt`), Playground/Home/Sound Library code exports, and repository documentation are updated for official launch while strictly preserving:

- Monochrome light-mode-only aesthetic (`color-scheme: only light`, no mascot)
- Self-hosted `Geist` at `16px` Medium `500` (`600` emphasis, `1.5` line height) and `IBM Plex Mono` for code
- All 24 procedural ASMR-inspired UI sounds and native default HRTF spatial audio
- GitHub Sponsors integration (`/sponsor/`, Home `Sponsors.`, Docs Partner spotlight, `README.md`, package `funding`)
- All 24 custom animated SVG icons kept private and exclusively inside `apps/web` (`apps/web/components/sound-icons/` and `apps/web/styles/sound-icons.css`)

Per owner instructions, no automated tests, browser checks, screenshots, or visual verification were created or executed, no packages were republished or version-bumped, and nothing was deployed or pushed.

---

## 2. Launch Readiness & Preservation Matrix

| Area                                                                                                          | Status                                            | Notes                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public npm packages (`@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt` @ `0.1.0`)     | **Published & verified**                          | Confirmed live on npmjs.com (`MIT`, GitHub Sponsors funding, resolved `^0.1.0` peer/runtime ranges, zero `workspace:` leaks)                                                                        |
| Browser CDN bundles (No Build Step)                                                                           | **Published & verified**                          | Verified HTTP `200` with CORS `*` on jsDelivr and unpkg for `dist/browser/pipiu.mjs` and `dist/browser/pipiu.global.js`                                                                             |
| Brand identity (Pipiu, tagline, monochrome light-mode, Geist 16px/500, no mascot)                             | **Already existing**                              | Preserved across all routes, primitives, and documentation                                                                                                                                          |
| 24 procedural ASMR-inspired UI sounds & native default spatial audio                                          | **Already existing**                              | Preserved untouched in `@pipiu/core` (`configuration.spatial = true`, HRTF/StereoPanner/matrix fallbacks, 44.1/48 kHz WAV export)                                                                   |
| Internal website animated icons (`apps/web/components/sound-icons/`)                                          | **Already existing**                              | Kept private inside `apps/web` (`"private": true`); excluded from all public npm packages; `docs/pipiu-icons.md` internal-only                                                                      |
| Developer docs (`/docs/`), Copy Page, View as Markdown (`/docs/<id>.md`), Open in ChatGPT & Open in Claude    | **Implemented**                                   | All 25 doc pages & generated `.md` endpoints updated with published install commands, verified CDN URLs, official npm links, and zero unpublished notices                                           |
| Public AI guides (`/agents.md`, `/llms.txt`, `/llms-full.txt`, `docs/API_REFERENCE.md`)                       | **Implemented**                                   | Updated for published `0.1.0` packages, npm URLs, and verified CDN paths; validated with `pnpm docs:check`                                                                                          |
| Sound Library, Home & Playground code exports                                                                 | **Implemented**                                   | All `@pipiu/*` imports and install comments updated; HTML exports use verified jsDelivr ESM CDN path                                                                                                |
| GitHub Sponsors & donation functionality (`/sponsor/`, Home `Sponsors.`, Docs Partner spotlight, `README.md`) | **Already existing** & **Implemented**            | Preserved intact (`https://github.com/sponsors/codeweb-dev`), opt-in recognition model preserved, core package name updated to `@pipiu/core` in `apps/web/lib/sponsors.ts`                          |
| GitHub `README.md`, `CHANGELOG.md`, `NPM_RELEASE.md`, `v0.1.0` release notes                                  | **Implemented**                                   | Added dynamic Shields.io npm version & download badges, official npm links, live CDN snippets, and official copy-ready `v0.1.0` release notes                                                       |
| SEO, structured data & social sharing (`robots.ts`, `sitemap.ts`, `manifest.ts`, JSON-LD, 1200×630 cards)     | **Implemented** / **Requires configuration**      | Driven by `NEXT_PUBLIC_SITE_URL`; `SoftwareApplication` JSON-LD includes `downloadUrl` pointing to `@pipiu/core` on npm; indexing activates once `NEXT_PUBLIC_SITE_URL` is configured in production |
| Security headers & zero-tracking privacy (`vercel.json`)                                                      | **Already existing** / **Requires configuration** | CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `/agents.md` (`text/markdown`), `/docs/*.md` (`text/plain; inline`), zero cookies/analytics        |
| Accessibility, audio & cross-browser UX                                                                       | **Not verified**                                  | Intentionally left for owner's personal review prior to deployment                                                                                                                                  |

---

## 3. Official Published Packages & Verified CDN Endpoints

### npm Packages (`0.1.0`)

- https://www.npmjs.com/package/@pipiu/core
- https://www.npmjs.com/package/@pipiu/react
- https://www.npmjs.com/package/@pipiu/next
- https://www.npmjs.com/package/@pipiu/vue
- https://www.npmjs.com/package/@pipiu/nuxt

### Verified Browser CDN Paths

- **ES Module (`<script type="module">`):**
  - `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
  - `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
- **Global Script (`window.Pipiu`, `<script>`):**
  - `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js`
  - `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.global.js`

---

## 4. Remaining Owner Actions & Future Patch Notes

### Required for Website Launch (Owner Action)

1. **Production Domain (`NEXT_PUBLIC_SITE_URL`)** — **Requires configuration:** Set `NEXT_PUBLIC_SITE_URL` in Vercel production environment variables before deploying so canonical URLs, `sitemap.xml`, `og:url`, `BreadcrumbList`, `/agents.md` prompts, and `index, follow` activate cleanly.
2. **Optional Search Verification Codes** — **Requires configuration:** Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and `NEXT_PUBLIC_BING_SITE_VERIFICATION` if using Google Search Console or Bing Webmaster Tools.
3. **Git Tag, GitHub Release & Production Deploy** — **Requires owner approval:** Commit launch updates on `main`, push tag `v0.1.0`, publish the GitHub Release using the copy-ready notes in [`NPM_RELEASE.md`](NPM_RELEASE.md), and deploy `apps/web` to Vercel.

### Optional Legal / Repo Decisions (Owner Approval)

4. **MIT Copyright Holder & Visual Asset Exclusion (`LICENSE`)**: Confirm whether to keep `Copyright (c) 2026 Pipiu contributors` or name a specific copyright holder, and whether to add an explicit exclusion clause in root `LICENSE` (or `NOTICE`) for website-specific visual assets (`brand/` and internal website animated icons).
5. **Audio Resale, Attribution & `docs/pipiu-icons.md`**: Confirm final standalone raw WAV resale/attribution terms in `docs/LICENSING.md` and whether internal `docs/pipiu-icons.md` stays tracked in the repository.

### Minor Package Notes for Future Patch Release (`0.1.1`)

- **npmjs.com README refresh:** Updated `packages/*/README.md` in git with verified live jsDelivr/unpkg CDN URLs and official npmjs.com links; npmjs.com will reflect those README updates upon publishing `0.1.1`.
- **Nuxt Kit `setup()` module hook (optional):** `pipiuNuxtModule` currently exposes `{ meta, defaults, createPlugin }`; standard `plugins: ["@pipiu/nuxt/plugin"]` and `createPipiuNuxtPlugin()` work cleanly in `0.1.0`, while direct `modules: ["@pipiu/nuxt"]` support can be added in a future release.

---

## 5. Manual Launch Checklist (For Owner Personal Review)

Because automated tests, browser checks, screenshots, and visual/audio verification were intentionally not executed per owner instruction, please personally review:

- [ ] **Environment & Build:** Set `NEXT_PUBLIC_SITE_URL` (and optional verification codes) in Vercel, build, and verify `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `/agents.md`, `/llms.txt`, `/llms-full.txt`, and `/docs/<id>.md`.
- [ ] **Website & Docs Review:** Inspect `/`, `/sounds/`, `/playground/`, `/docs/`, `/sponsor/`, `/terms/`, `/privacy/`, `/license/`, and `/404` on desktop and mobile viewports; verify Geist `16px` Medium `500`, monochrome light mode, official npm links, and GitHub Sponsors links.
- [ ] **Docs AI Actions:** Test **Copy Page**, **View as Markdown**, **Open in ChatGPT**, **Open in Claude**, and **Copy AI prompt** across `/docs/` pages.
- [ ] **Code Exports & CDN:** Verify Sound Library copy, Playground framework snippets (including HTML CDN), and a live HTML test page loading `pipiu.mjs` and `pipiu.global.js` from jsDelivr/unpkg.
- [ ] **Audio & Spatial Verification:** Audition all 24 ASMR-inspired sounds, Play all sequence, spatial positioning, Playground ADSR/2D spatial edits, and 16-bit WAV downloads on real desktop/mobile hardware.
- [ ] **Tag & Deploy:** Push `main`, tag `v0.1.0`, publish the GitHub Release, and deploy the website to Vercel.
