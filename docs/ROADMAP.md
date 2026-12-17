# Delivery roadmap

Proceed in order. A check means the phase output has been prepared. Review each exit gate with the owner before starting the next phase. Use [P1–P9](PRD.md) for the release journeys and the [decision log](DECISIONS.md) for pending input.

## [x] 1. Planning and documentation

Inspect the workspace, review the three references and branding board, define scope, write the two root guides and seven planning documents. **Exit** — all nine files are readable and cross-linked, 24 unique sound briefs cover six categories, and assumptions and open decisions are explicit. No installation or implementation.

## [x] 2. Design foundations — approved and complete

Prepared [brand vectors](BRANDING.md), [proofs](foundations/review.html), [tokens](foundations/tokens.json) and [foundation specifications](DESIGN_SYSTEM.md). [Contrast results](foundations/ACCESSIBILITY.md) cover both themes. Figma file creation succeeded, but MCP quota blocked page and style authoring. Use the local handoff.

**Approved by the owner on 2026-12-13.** Use the local drawings and foundations for component design. The approval covers the local handoff only.

## [x] 3. Design components — approved and complete

Prepared [component specifications and validation](components/README.md), [semantic aliases](components/component-tokens.json) and the [local review sheet](components/review.html). The sheet demonstrates both themes and the 24 presets. Playback and WAV export are simulated. Figma MCP access remains quota-limited.

**Approved by the owner on 2026-12-14.** Keep the local component set and tokens. Use compact sound cards, immediate replay for short cues and pause and resume in Playground.

## [x] 4. High-fidelity UI design — approved and complete

Prepared the [interactive prototype](pages/review.html) and [review guide and evidence](pages/README.md) for Landing Page, Sound Library, Playground and Documentation. The local design review covers P1–P6 and P9 in both themes, including 320px, tablet, desktop, enlarged text and failure recovery. The Starter quota still blocks Figma. Playback and export are simulations.

**Approved by the owner on 2026-12-14.** The four local pages, layouts, branding, mascot, components and interaction designs are the visual reference for production. Keep immediate restart for short cues and pause and resume in Playground.

## [x] 5. Project scaffolding — approved and complete

The [workspace](ARCHITECTURE.md) includes a static Next.js shell, strict TypeScript, two private ESM libraries, shared UI and JSON-generated styles. [Setup and commands](../README.md) cover a frozen install and local checks. The [licensing notes](LICENSING.md) separate exported sounds, branding and fonts from MIT code.

**Local exit evidence · 2026-12-14**

- A clean temporary checkout of the source files passed frozen installation using the local package cache. Verified all workspace links. ESLint, formatting, strict type checks, the design proof sync check and three Vitest tests passed. Both empty ESM entry points and declarations built. Node imported both packages without browser globals. A strict NodeNext TypeScript consumer resolved the built declarations.
- Development returned HTTP 200 on all four routes. Static export passed 12 Playwright checks across Chromium 160, Firefox 162 and WebKit 27.2. Coverage includes deep links, font loading, SVGs, theme switching, keyboard focus, reduced motion and 320, 768, 1024 and 1440px layouts.
- CI is configured locally. A hosted run, release packaging, physical devices and assistive technology are unverified. Phase 5 excluded playback, the catalog, editor and WAV export. See the [open decisions](DECISIONS.md) for rights and package names.

**Tooling notes.** The first install logged slow registry requests. The final frozen run passed without retries. In a terminal the local pnpm 11 launcher reported using Node to start the pinned pnpm 12 executable. Next lists its disabled agent upgrade prompt under experiments. Playwright’s workers can report a harmless terminal color conflict when both NO_COLOR and FORCE_COLOR are set. Firefox uses a separate test home on macOS 27 to avoid the protected system profile directory.

**Approved by the owner on 2026-12-14.** Approval covers the monorepo, installed dependencies, development infrastructure, token integration, branding assets and validation results.

## [x] 6. Core sound engine — approved and complete

Implemented [the typed API, lifecycle, synthesis and transport](ENGINE.md) in the private core workspace. Run `pnpm audio` for [local audio review](http://127.0.0.1:4174/). The eight diagnostic examples are temporary. The production routes, design prototypes and React adapter are unchanged.

**Local exit evidence · 2026-12-14**

- The build, Node import traps, separate strict TypeScript consumer, lint, type checking, formatting, proof sync and 12 Vitest tests passed. No new dependency or lockfile change.
- All 27 Playwright checks passed in Chromium, Firefox and WebKit. Live signals, monitor controls, interruption, bounded overlap, pause, resume, resource cleanup and offline buffers passed alongside all 12 existing site checks. See [the signal and package measurements](ENGINE.md#phase-6-verification--2026-12-14).
- Human listening and physical-device behavior remain unverified. No production presets, React hooks, WAV pipeline or website integration were added.

**Approved by the owner on 2026-12-14.** Approval covers the engine, public API, diagnostics, synthesis architecture, resource management and validation results.

## [x] 7. Original sound presets — approved and complete

Implemented [24 original procedural presets](CATALOG.md), four per category. Their [typed metadata and constraints](ENGINE.md) match the approved briefs. The eight diagnostic definitions stay internal. Start `pnpm audio` for [sound review](http://127.0.0.1:4174/catalog.html) and follow the [listening guide](LISTENING.md).

**Local exit evidence · 2026-12-14**

- Build, ESM import, formatting, lint, strict type checking, design sync, 37 unit checks and 39 Playwright checks passed. The three desktop engines exercised live playback, signal quality at 44.1 and 48 kHz, transport, review tools and regressions in the original harness and site.
- [Signal results](CATALOG.md) and [package size](ENGINE.md#core-build-sizes-in-bytes) cover production defaults and the change from Phase 6. No dependencies, samples or public pages were added.

**Approved by the owner on 2026-12-14.** Approval covers all 24 production presets, their sound identities and procedural recipes, the production catalog, listening review harness and technical validation. Physical hardware and mobile interruption checks remain release work.

## [x] 8. Production website implementation — approved and complete

- The local static export implements the four approved routes, six featured presets, 24-sound library, reusable UI and preview controls, persistent themes, private React adapter, offline waveform cache and verified GitHub navigation.
- **Review scope** — P1–P3 and P6 browsing and playback. Playground can open and preview a stable sound ID. Editing, pause/resume controls and WAV export remain in Phase 9. Public installation and full documentation remain in Phase 10.
- See [website verification](ARCHITECTURE.md#phase-8-validation) for build measurements, supported test engines and review limits.

**Approved by the owner on 2026-12-14.** Approval covers the production website, responsive layouts, sound library, React adapter, real audio integration and waveforms, branding implementation and reported validation.

## [x] 9. Sound Playground and WAV export — approved and complete

- The existing static Playground route supports all 24 presets, basic and advanced editing, original and customized audition, per-preset reset and storage, rendered waveforms, three code examples and WAV downloads. Library download actions use preset defaults. See [the audio API](ENGINE.md#offline-rendering-and-wav).
- **Local exit evidence** — Formatting, lint, strict type checking, design sync, static export and ESM imports passed. The 42 unit checks include generated JavaScript, TypeScript and React examples checked against the built declarations. The 77 browser checks passed in Chromium, Firefox and WebKit, with four Chromium-only permutations skipped in the other engines.
- Every default WAV decoded at both 44.1 and 48 kHz in each browser. The suite also checked edited export and PCM bounds, mute and listening-volume independence, pause and resume, corrupted settings, clipboard denial, failed render recovery, stale request cancellation and object URL cleanup.
- Physical-device listening, downloads and assistive technology review remain release gates.

**Approved by the owner on 2026-12-14.** Approval covers Playground, customization, transport, code examples and WAV export.

## [x] 9.5. Website redesign — owner review pending

- Lead Home with all 24 tactile sound pads, then a brief introduction paired with the interactive white bird, a balanced pitch workbench with live waveform preview, framed JavaScript snippet and WAV export. Use hairline-divided rows and refined grid cards in Sounds, a sticky code frame beside the preview and fader controls in Playground, and a left-ruled sidebar beside Docs. Use Geist at 400, 500 and 600 for all UI typography, IBM Plex Mono exclusively for code, a fixed light monochrome canvas, subtle spring micro-interactions and the reactive white mascot across all routes. Preserve the 24 recipes, audio behavior, examples and exports.
- Review the [updated proofs and screenshots](pages/README.md). Check clarity, control density, phone layouts and the revised sound descriptions.
- Design sync, formatting, lint, strict types, 42 unit tests, the static build and ESM imports passed. Playwright passed 80 checks in Chromium, Firefox and WebKit, with four Chromium-specific permutations skipped elsewhere. The sampler test compares original and adjusted WAVs and verifies that the example follows the pitch while Playground retains its own settings. Layout checks cover 320, 390, 768, 1024 and 1440px at 100% and 200% root text size under both system appearance settings.
- **Exit** — wait for owner approval of the redesigned website before starting Phase 10. Physical-device listening, browser zoom and assistive technology review remain release gates.

## [ ] 10. Developer documentation

- Write all P8 topics using the real API. Include accessible visual feedback, a custom variant, a React button and verified package names. Update README.
- Added the public `/agents.md` AI integration guide (`apps/web/public/agents.md`), homepage/nav/docs/footer entry points, and `pnpm docs:check` (`tools/docs/sync-reference.ts`) single-source-of-truth verification.
- **Exit** — P7–P8 pass with packed artifacts in clean JS, strict TS and React consumers. Generated snippets compile and play on interaction. Check every link.

## [ ] 11. Testing and accessibility review

- Run unit, package and browser suites. Test all P1–P9 journeys, keyboard, screen reader, zoom, reduced motion, contrast and a fixed light appearance. Review physical-device audio, download behavior and sustained playback resource use.
- **Exit** — record browser/device versions, listening results and known limits. Resolve release-blocking defects, rerun affected tests and publish the tested compatibility matrix in docs.

## [ ] 12. Package publication and deployment

- Published and confirmed `0.1.0` on npm for all five public sound packages (`@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) under the MIT License with GitHub Sponsors funding metadata and resolved `^0.1.0` dependency/peer ranges. Verified live jsDelivr and unpkg CDN endpoints for `dist/browser/pipiu.mjs` and `dist/browser/pipiu.global.js`. Website (`apps/web`), `@pipiu/ui`, root workspace, and all 24 internal animated icons remain private.
- Updated all website docs, `/docs/<id>.md` Markdown exports (Copy Page, View as Markdown, Open in ChatGPT, Open in Claude), `/agents.md`, `/llms.txt`, `/llms-full.txt`, Home/Playground code exports, `README.md` (with dynamic npm version & download badges), `CHANGELOG.md`, `NPM_RELEASE.md`, and `PRODUCTION_READINESS.md` for official website launch.
- **Exit** — owner personally reviews/tests the updated website, tags `v0.1.0` and publishes the GitHub Release via `NPM_RELEASE.md`, and deploys `apps/web` to Vercel with `NEXT_PUBLIC_SITE_URL`.
