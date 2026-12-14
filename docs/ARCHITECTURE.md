# Workspace architecture

Phase 5 establishes four private workspaces. The app verifies routing, shared styles, assets and themes. The audio behavior below is proposed for future phases. The [README](../README.md) contains setup, commands and build instructions.

## Ownership and dependencies

| Path and local name                  | Present boundary                                                                                                                                                       | Later responsibility                                                         |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `packages/core` · `pipiu`            | No runtime dependencies. Empty ESM entry and declaration. `src/{engine,presets,effects,export,types,utils}` and `tests`                                                | Framework-independent Web Audio engine, typed catalog, validation and export |
| `packages/react` · `@pipiu/react`    | Empty ESM entry and declaration. `src/{hooks,provider,types}` and `tests`. Host supplies React ^19 and core via workspace peer. Development links resolve both locally | React adapter without a second engine                                        |
| `packages/ui` · `@pipiu/ui`          | Private source exports, React ^19 peer, Lucide and Motion. `src/{components,tokens,styles,types,utils}` and `tests`                                                    | Reusable presentation. Receive data and callbacks, never own audio           |
| `apps/web` · `@pipiu/web`            | Next.js, React DOM, React and all three local packages via workspace links. Only UI is needed in the running shell                                                     | Catalog, site state and editor orchestration                                 |
| `docs`, `tests`, `.github/workflows` | Specifications, approved proofs, browser checks and read-only CI                                                                                                       | Extend validation as features land                                           |

All versions are pinned in the manifests and [lockfile](../pnpm-lock.yaml). The root sets strict TypeScript with unchecked indexed access checks. Core and adapter use tsup with a neutral target, ESM exports, `sideEffects: false` and declarations in each package’s `dist`. Both runtime bundles are intentionally empty. The build imports them by package name from the app with traps for browser globals. Next compiles the private UI source directly. No UI bundle or separate build orchestrator is needed.

## Verified toolchain · 2026-12-14

| Scope               | Versions                                                                                                                                       |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Local runtime       | Node 22.22.1, pnpm 12.29.0                                                                                                                     |
| App                 | Next.js 16.5.1, React and React DOM 19.3.1                                                                                                     |
| Styling and UI      | Tailwind CSS and @tailwindcss/postcss 4.3.5, PostCSS 8.5.35, Motion 15.0.2, lucide-react 1.91.0                                                |
| Build and types     | TypeScript 6.0.3, tsup 9.0.0, @types/node 22.20.8, @types/react 19.3.3, @types/react-dom 19.3.0                                                |
| Tests               | Vitest 5.1.2, @playwright/test 1.66.0                                                                                                          |
| Formatting and lint | Prettier 3.10.2, ESLint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.75.0, @next/eslint-plugin-next 16.5.1, eslint-plugin-react-hooks 7.1.1 |

The TypeScript lint tools require TypeScript below 6.1. The Next rule plugin and React Hooks rules work directly with ESLint 10. The full Next lint preset pulls in plugins whose peer ranges stop at ESLint 9. Keep strict pnpm peer checks enabled. Motion is available for later approved reactions and currently absent from the client implementation. Web Audio will use browser APIs with no library dependency.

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

## Proposed public behavior

Package names below are examples pending registry and ownership checks. These calls illustrate the intended developer experience inside a user event handler.

```ts
import { pipiu } from "pipiu"

pipiu.configure({ volume: 0.4, muted: false, maxPolyphony: 4 })
await pipiu.play("click")
await pipiu.play("bubble", { volume: 0.35, pitch: 1.2, duration: 150 })
```

- Derive SoundId from the catalog. Expose read-only metadata for browsing. Keep synthesis recipes internal. Validate unknown IDs, waveform choices, finite numbers and bounds at runtime for JavaScript callers before scheduling or allocating buffers.
- Proposed play result is a promise reporting started, muted, blocked or unavailable. Resolve when scheduling succeeds, independent of cue completion. Surface invalid arguments as documented errors. The site tracks the latest preview by ID and a completion callback or handle, clearing stale indicators on replacement.
- configure merges validated global settings without initializing audio. Proposed defaults are volume 0.4, muted false and four concurrent voices. Validate the polyphony ceiling during stress tests. The site uses one preview voice at a time.
- The same options describe volume, pitch, duration, waveform, attack, decay, sustain and release in [sound units](SOUND_GUIDELINES.md). Serialize only intentional overrides from validated state. A separate WAV export function accepts the same ID and options and returns a promise of a Blob. Finalize signatures and failure types before Phase 6 implementation.
- In React, useSound("success") would return a callback for an event handler. Never play in render or an effect. Ship the adapter alongside core and document direct calls too.

## Audio lifecycle and failure handling

1. Import and configuration remain side-effect free with respect to audio. On an explicit Play gesture, create or resume one AudioContext before awaiting other work. Follow [MDN playback guidance](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices). If suspended after interruption, require a fresh gesture. Never queue blocked previews for later.
2. Resolve preset plus overrides into a bounded schedule. Pass a BaseAudioContext, destination and start time to the same scheduler for live and offline use. Route live voices through master gain and peak protection. Fade the oldest voice at capacity. Stop and disconnect ended nodes, including interrupted voices.
3. For live edits, coalesce changes and preview on commit only after explicit playback activation. Keep a Play button available. On export, snapshot settings, allocate a fresh offline context and [render to an AudioBuffer](https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext/startRendering). Encode locally. Prevent duplicate jobs and revoke download URLs after use.
4. Detect playback, offline rendering and clipboard support separately. Offer a text explanation, manual copy or retry as appropriate. If downloads require a second gesture, present a prepared file link. Keep settings in memory if browser storage is unavailable.

## Verification boundaries

Phase 5 verifies source imports and token generation with Vitest. Playwright uses Python’s standard static server against the built output. It tests all four deep links, locally loaded fonts, SVG decoding and byte equality, the favicon, focus, reduced motion, both themes and four grid widths. On macOS, Firefox uses project-local test data and WebKit uses Option+Tab to reach links. CI runs the build through `pnpm test:e2e`. See [Phase 5 evidence](ROADMAP.md) for coverage and remaining gates.

### Later acceptance

Vitest covers catalog consistency, validation, scheduling math, code generation and PCM encoding. Test Node import with no browser globals. Playwright covers real rendering, site journeys and static deep links in Chromium, Firefox and WebKit. Supplement with Safari on iOS and Chrome on Android for gesture, interruption and download behavior. Publish a compatibility matrix only after testing. Browser engines may differ in resampling, timing and output hardware. Test perceptual agreement and bounded measurements without promising bit-identical files.
