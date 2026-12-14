# Workspace architecture

Phase 5 establishes four private workspaces. The app verifies routing, shared styles, assets and themes. The [Phase 6 engine](ENGINE.md) now powers the [Phase 7 catalog](CATALOG.md) and two standalone review pages. The [README](../README.md) contains setup, commands and build instructions.

## Ownership and dependencies

| Path and local name                  | Present boundary                                                                                                                                                       | Later responsibility                                               |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `packages/core` · `pipiu`            | Dependency-free ESM engine, validated settings, typed production catalog, live and offline scheduling and declarations                                                 | WAV export                                                         |
| `packages/react` · `@pipiu/react`    | Empty ESM entry and declaration. `src/{hooks,provider,types}` and `tests`. Host supplies React ^19 and core via workspace peer. Development links resolve both locally | React adapter without a second engine                              |
| `packages/ui` · `@pipiu/ui`          | Private source exports, React ^19 peer, Lucide and Motion. `src/{components,tokens,styles,types,utils}` and `tests`                                                    | Reusable presentation. Receive data and callbacks, never own audio |
| `apps/web` · `@pipiu/web`            | Next.js, React DOM, React and all three local packages via workspace links. Only UI is needed in the running shell                                                     | Catalog, site state and editor orchestration                       |
| `docs`, `tests`, `.github/workflows` | Specifications, approved proofs, browser checks and read-only CI                                                                                                       | Extend validation as features land                                 |

All versions are pinned in the manifests and [lockfile](../pnpm-lock.yaml). The root sets strict TypeScript with unchecked indexed access checks. Core and adapter use tsup with a neutral target, ESM exports, `sideEffects: false` and declarations in each package’s `dist`. The React entry remains empty. The build imports them by package name from the app with traps for browser globals. Next compiles the private UI source directly. No UI bundle or separate build orchestrator is needed.

## Verified toolchain · 2026-12-14

| Scope               | Versions                                                                                                                                       |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Local runtime       | Node 22.22.1, pnpm 12.29.0                                                                                                                     |
| App                 | Next.js 16.5.1, React and React DOM 19.3.1                                                                                                     |
| Styling and UI      | Tailwind CSS and @tailwindcss/postcss 4.3.5, PostCSS 8.5.35, Motion 15.0.2, lucide-react 1.91.0                                                |
| Build and types     | TypeScript 6.0.3, tsup 9.0.0, @types/node 22.20.8, @types/react 19.3.3, @types/react-dom 19.3.0                                                |
| Tests               | Vitest 5.1.2, @playwright/test 1.66.0                                                                                                          |
| Formatting and lint | Prettier 3.10.2, ESLint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.75.0, @next/eslint-plugin-next 16.5.1, eslint-plugin-react-hooks 7.1.1 |

The TypeScript lint tools require TypeScript below 6.1. The Next rule plugin and React Hooks rules work directly with ESLint 10. The full Next lint preset pulls in plugins whose peer ranges stop at ESLint 9. Keep strict pnpm peer checks enabled. Motion is available for later approved reactions and currently absent from the client implementation. Core uses native Web Audio without a library dependency.

## Design inputs and outputs

The [approved page prototype](pages/review.html) guides production work in Phase 8. `apps/web/app` currently holds a shared layout and four placeholder pages. The app has local `components`, `hooks`, `lib`, `styles` and build `scripts`. Development and builds both run [prepare.ts](../apps/web/scripts/prepare.ts). Restart development after editing design inputs.

1. [generate.ts](../packages/ui/src/tokens/generate.ts) reads [foundation JSON](foundations/tokens.json) and [component aliases](components/component-tokens.json). It writes ignored `packages/ui/src/tokens/generated.css`. Tailwind consumes these declarations through `@pipiu/ui/styles.css`. Use `var(--color-secondary-text)`, `var(--space-12)` or `var(--card-radius)`. Pair font family and type size classes such as `font-code text-code`. Type sizes and tracking are in rem, leading is unitless, geometry uses px and durations use ms. Layout rules and Tailwind variants share the JSON minima.
2. The shared stylesheet uses system color scheme with light fallback and honors an explicit theme through in-app navigation. The shared button exposes pressed state. Reduced motion zeros duration tokens. Semantic color aliases, borders, focus width and offset, elevation and spring values come from the same inputs. The UI package also exports both source objects as `foundations` and `components`.
3. The preparation script copies the nine original [SVGs](foundations/brand), both Latin WOFF2 fonts and OFL notices byte-for-byte into ignored `apps/web/public/{branding,mascot,fonts}`. The shell switches masters for the wordmark and happy bird. It preloads Nunito and uses optional font display to avoid late swaps. A slow first load may retain the system fallback until the next navigation. No remote font fetch or Apple font file is needed.
4. The existing [proof generator](components/sync.py) stays independent of application builds. After approved input changes, refresh the offline proofs with `python3 docs/components/sync.py` and check with `--check`.

## Website

The four [Next.js static export](https://nextjs.org/docs/app/guides/static-exports) routes use trailing slashes so a plain file server can resolve directory indexes. The layout and page content render at build time. Navigation and theme controls hydrate on the client. Project-owned agent instructions stay in the root guide. The Next CLI’s automatic agent rule and upgrade reminder edits are disabled.

Later, place interactive controls behind client boundaries. Use the shared layout for monitor state. Resolve a playground query such as /playground?sound=bubble on the client, validate it against the catalog and offer a clear fallback for unknown IDs. No server routes, database, authentication or remote audio files.

Filter locally. Generate default waveform peak data from browser renders during the build pipeline in Phase 8, keyed by preset ID. Test for drift when recipes change. Refresh edited peaks after interaction with a bounded offline render, ignoring stale results. Keep playback usable if graphics fail. No audio constructor runs during static page generation.

## Core audio and site boundaries

The [engine contract](ENGINE.md) covers types, units, playback outcomes, recovery and signal checks. Core exports a shared `pipiu` and a factory `createPipiu()`. Neither allocates audio on import. Configure volume, mute, overlap and the voice limit without activating playback. After a gesture, `initialize()` or `play()` creates or resumes one live context per instance. Play returns a promise. Successful scheduling gives the caller a handle with state, position, completion, stop, replay, pause and resume.

Use [the scheduler](../packages/core/src/engine/schedule.ts) for live graphs and offline buffers. Its inputs are independent of React, Next and site state. Default playback replaces the last voice. Intentional overlap uses bounded, oldest-first replacement. Each voice has a smoothed mix gain. Pause preserves an individual position and uses offline rendering on first resume. No shared context suspension is needed.

The [production registry](../packages/core/src/presets/registry.ts) assembles six category modules. An internal [factory](../packages/core/src/engine/create.ts) takes a typed resolver from the [shared registry validator](../packages/core/src/engine/registry.ts). The root export binds only the production resolver. The separate diagnostic module binds the same factory to its eight fixtures. The public catalog is frozen metadata with constraints, separate from layers and engine state. Neither tests nor diagnostic definitions enter the core build.

Run `pnpm audio` on loopback port 4174 for [diagnostics](../tools/audio/index.html) and [catalog review](../tools/audio/catalog.html). The script bundles two browser entries under ignored `tools/audio/dist` and copies approved proof styles, fonts with notices and brand masters there. Both tools stay outside the app and package exports. The catalog tool invokes the same live instance as its browser tests and imports offline rendering internally for signal inspection. A generation counter cancels sequences and another discards stale renders. Local storage holds only per-cue reviews and their sound overrides. Monitor state and active edits live in memory. Neither page uploads data. No public graph, offline renderer or WAV API was added.

### Integration in later phases

Use one site-owned engine with one active preview. Keep monitor volume and mute in the shared layout, separate from the recipe and generated snippet. Track the latest handle to avoid stale completion indicators. Coalesce committed edits only after explicit activation. In React, call playback in an event handler. Leave render, effects and navigation silent.

For Phase 9, snapshot settings and render a fresh offline buffer before local encoding. Detect playback, offline and clipboard support independently. Prevent duplicate jobs and revoke download URLs. Provide manual copy and retry, and a prepared download link if the browser requires a second gesture.

## Verification boundaries

Vitest verifies source imports, token generation and the core engine. Playwright uses Python’s standard static server against the built output. It tests all four deep links, locally loaded fonts, SVG decoding and byte equality, the favicon, focus, reduced motion, both themes and four grid widths. On macOS, Firefox uses project-local test data and WebKit uses Option+Tab to reach links. CI runs the build through `pnpm test:e2e`. Playwright also serves both standalone harnesses for live playback, interruption, cleanup and offline signal checks. See [Phase 5–7 evidence](ROADMAP.md).

### Later acceptance

Vitest covers catalog consistency, validation, scheduling math, code generation and PCM encoding. Test Node import with no browser globals. Playwright covers real rendering, site journeys and static deep links in Chromium, Firefox and WebKit. Supplement with Safari on iOS and Chrome on Android for gesture, interruption and download behavior. Publish a compatibility matrix only after testing. Browser engines may differ in resampling, timing and output hardware. Test perceptual agreement and bounded measurements without promising bit-identical files.
