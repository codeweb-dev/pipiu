# Workspace architecture

Pipiu runs as a static website and private ESM workspaces. The [README](../README.md) lists setup and commands. The [design proofs](pages/review.html) and [approved production catalog](CATALOG.md) govern the two main implementation surfaces.

| Workspace                         | Responsibility                                                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `packages/core` · `@pipiu/core`   | Typed catalog, validated settings, browser lifecycle, signal scheduling and transport. Framework-independent.            |
| `packages/react` · `@pipiu/react` | React 18/19 provider, hooks, and accessible sound triggers backed by `useSyncExternalStore`.                             |
| `packages/next` · `@pipiu/next`   | SSR-safe Next.js App Router and Pages Router providers with route-change audio cleanup.                                  |
| `packages/vue` · `@pipiu/vue`     | Vue 3 plugin, composables, `SoundButton`, and `v-sound` directive.                                                       |
| `packages/nuxt` · `@pipiu/nuxt`   | SSR-safe Nuxt 3/4 plugin, module, composables, and directive.                                                            |
| `packages/ui` · `@pipiu/ui`       | Presentation, local icons, actions, code copying, and generated tokens. No engine dependency.                            |
| `apps/web` · `@pipiu/web`         | Next.js pages, navigation, local preview preferences, catalog controls, waveform rendering, and internal `sound-icons/`. |
| `tools/audio`                     | Standalone signal diagnostics and listening review. Both use the same scheduler and are served separately on port 4174.  |

Node 22.22.1 and pnpm 12.29.0 drive the local verification. Exact library versions live in the workspace manifests and lockfile. The root sets strict TypeScript with unchecked indexed access checks. Core and adapter use tsup with a neutral target, ESM and declarations. Both import in Node with traps for browser globals. Next compiles the private UI source directly. The existing icon library is tree-shaken. Motion remains outside the client bundle.

## Design inputs and asset preparation

[prepare.ts](../apps/web/scripts/prepare.ts) runs before development and the production build. It generates the ignored token CSS from the [foundation JSON](foundations/tokens.json) and [component aliases](components/component-tokens.json). It copies seven [original SVGs](foundations/brand), two WOFF2 fonts and OFL notices byte-for-byte. Variable Geist and IBM Plex Mono are served locally with swap font display. The app preloads both fonts. The [offline proof sync tool](components/sync.py) stays independent.

The document uses a fixed white canvas and light native controls. Storage is limited to preview settings and edits. No appearance script runs before hydration.

## Static routes

All four routes use trailing slashes for directory indexes. The shared server layout provides the frame with a client provider, menu and monitor controls. Route files render static content and pass only needed catalog metadata into client components.

| Route                       | Local implementation                                                                                                                                                                                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                         | All 24 presets precede the introduction. Tile selection sets the Playground ID. Temporary pitch changes update audition, WAV and JavaScript without writing to browser storage.                                                                                             |
| `/sounds/`                  | 24 core presets, case-insensitive local search, category intersection, grid/list layout, waveform peaks, copying, default WAV downloads and sound-specific links.                                                                                                           |
| `/playground/?sound=bubble` | Validated query ID after hydration. The static shell shows Bubble by default. Unknown IDs show a fallback explanation. The editor supports saved overrides, original and customized playback, waveform, code and WAV. The return link focuses the sound’s Customize action. |
| `/docs/`                    | Anchored contents, private workspace setup, keyboard framework tabs and examples using the real API. Release instructions are scheduled for Phase 10.                                                                                                                       |

[Shared components](../packages/ui/src/components) render actions, icon buttons, code blocks, and copy states. The application composes compact cards, list rows, waveform and duration, preview controls, search, category filters, layout segments, Play/Replay and the status and empty states. Native disclosure, select, range and radio elements establish keyboard behavior. The website uses inline copy and error feedback.

## Audio and preview preferences

The root [React provider](ENGINE.md#react-adapter) owns one core engine. Only an explicit play action initializes audio. The core reuses its context and schedules one preview by default. New requests cancel older starts and replace playback. Native completion and context interruption reach the UI through the core handle. Route changes stop playing and pending previews while retaining the context. Provider cleanup disposes it. Both default and adjusted listening gain live on the output bus, independent of recipe gain.

The header restores valid volume and mute preferences from `pipiu-preview` in local storage and writes on user changes. Invalid stored fields use the core defaults. Storage unavailability keeps the session functional. The adapter does not depend on browser storage. Library and sampler use the same preferences.

Waveforms use [quantized offline peak data](ENGINE.md#static-waveform-generation). Default signals are rendered once during cache generation, and browsers display the same small SVG paths without allocating audio to produce graphics. The regeneration command uses the existing harness and validates a complete render before writing. Browser compatibility for sound playback is independent of clipboard and offline rendering support.

## Phase 8 validation

Use `pnpm test:e2e` to build, check package imports and serve the static export through Python. The test suite covers the original diagnostics and production catalog review in all three installed desktop browser engines. It also checks the page routes, responsive layouts, real audio, navigation, clipboard denial and listening preferences. The [roadmap](ROADMAP.md) records the approval gate.

- The static build and Node ESM import checks, ESLint, strict TypeScript, Prettier, design proof synchronization and 39 unit checks passed.
- Playwright passed 62 checks in desktop Chromium 160.0.8195.19, Firefox 162.0 and WebKit 27.2. A waveform cache check and a clipboard round trip ran in Chromium. Their four Firefox and WebKit permutations were skipped. Offline signal and clipboard recovery tests ran in all three.
- Each engine checked the four routes at 320, 390, 768, 1024 and 1440 CSS px in light and dark themes at 100% and 200% root text sizing. The 390px and 1440px Chromium captures document the visual comparison. Screen readers, browser zoom and physical devices still need review.

### Static build measurements

Measured `apps/web/out` after the Phase 8 production build. Sizes are bytes. Each script total counts the unique modern JavaScript files referenced by that route’s HTML and excludes the legacy `nomodule` script. Compression is gzip level 6 on each file. The local Python server serves the raw files.

| Route      |  HTML raw / gzip | JavaScript raw / gzip | CSS raw / gzip |
| ---------- | ---------------: | --------------------: | -------------: |
| Home       |   32,145 / 7,226 |     521,303 / 161,228 | 37,840 / 7,331 |
| Sounds     | 121,426 / 14,403 |     522,333 / 161,739 | 37,840 / 7,331 |
| Playground |   25,867 / 6,692 |     521,645 / 161,440 | 37,840 / 7,331 |
| Docs       |   24,100 / 6,013 |     511,995 / 158,002 | 37,840 / 7,331 |

The export contains 52 files totaling 1,132,477 bytes, including route payloads, legacy assets, fonts and SVGs. The two fonts total 49,168 bytes. Seven of eight modern script files are shared across all four routes. The standalone ESM core is 31,615 bytes raw and 8,989 bytes gzip. The adapter is 2,949 bytes raw and 1,033 bytes gzip. The waveform JSON source is 4,357 bytes. Lighthouse and field performance were outside this review.

### Playground and WAV export

The site restores version 1 overrides per preset after hydration and validates them against the current catalog. The static shell and default waveforms require no audio context. The editor debounces custom waveforms by 120 ms, serializes offline render requests and discards obsolete results. It derives 40 peak bins from the same mono render used for WAV and displays them on a shared amplitude scale. Up to eight renders remain in memory for reuse. The playhead reads the active playback handle’s audio clock. Reduced-motion mode hides the moving playhead and preserves text status.

Changing a configuration or leaving its view cancels the corresponding download request and releases its object URL. Render failures leave the editor, copying and live preview available. Physical-device listening, interruption and download testing remain release gates.
