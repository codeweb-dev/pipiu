# Pipiu

**Little sounds. Big feelings.**

Pipiu is a framework-independent, open-source UI sound library of 24 procedural cues with native Web Audio spatialization. Find a cue by the action it accompanies, audition it in your browser, customize its pitch, timing, or spatial position, then integrate it in React, Next.js, Vue, Nuxt, JavaScript/TypeScript, or plain HTML without a build step, or export a WAV file.

**Phase 9 is approved.** The [redesigned website and screenshots](docs/pages/README.md) are ready for Phase 9.5 review. Phase 10 awaits owner approval.

## Workspace packages

All packages live inside this monorepo (`private: true`, prepared for npm distribution without being published yet):

| Package        | Path             | Purpose                                                                                                |
| -------------- | ---------------- | ------------------------------------------------------------------------------------------------------ |
| `pipiu`        | `packages/core`  | Zero-dependency core engine, 24 sounds, spatializer, `pipiu/sounds/<id>`, DOM helpers, browser/WAV     |
| `@pipiu/react` | `packages/react` | React 18/19 `PipiuProvider`, `useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `SoundTrigger` |
| `@pipiu/next`  | `packages/next`  | SSR-safe Next.js `PipiuAppProvider`, `PipiuNextProvider`, storage hydration, route cleanup             |
| `@pipiu/vue`   | `packages/vue`   | Vue 3 `PipiuPlugin`, `useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `v-sound` directive    |
| `@pipiu/nuxt`  | `packages/nuxt`  | SSR-safe Nuxt 3/4 `createPipiuNuxtPlugin`, `pipiuNuxtModule`, composables, `SoundButton`, `v-sound`    |

Tree-shakeable single-sound imports (`import { bubble } from "pipiu/sounds/bubble"`) bundle only the selected cue, and `pnpm --filter pipiu build` also emits standalone browser bundles in `packages/core/dist/browser/pipiu.mjs` (ESM) and `packages/core/dist/browser/pipiu.global.js` (`window.Pipiu`).

## Review the audio

After the frozen install below, run `pnpm audio` and open [Sound review](http://127.0.0.1:4174/catalog.html). Start with low preview volume. Play a sound, compare A/B, or choose a category and play the results. Mark each verdict, add notes and copy the JSON. See [listening instructions](docs/LISTENING.md) and [the measured catalog](docs/CATALOG.md). The eight internal [diagnostic signals](http://127.0.0.1:4174/) remain available on the same server. Stop it before `pnpm test:e2e`.

In the private workspace, import `catalog` and `pipiu` from `"pipiu"`. Read `catalog` without activating audio. Call `await pipiu.play("bubble", { pitch: 1.2, duration: 150 })` inside a button handler. See [types, settings and playback outcomes](docs/ENGINE.md). No registry install is required.

## Run locally

Use Node.js 22.18+ on the 22 line (tested with 22.22.1) and [pnpm](https://pnpm.io/installation) 12.29.0. The root manifest lists other supported Node ranges. Use Python 3 for the proof check and the static browser test server. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Home](http://127.0.0.1:3000/), [Sounds](http://127.0.0.1:3000/sounds/), [Playground](http://127.0.0.1:3000/playground/) or [Docs](http://127.0.0.1:3000/docs/). The site always uses a light canvas. Preview volume and mute persist in the current browser. Listening volume starts at 40% and is independent of recipe volume.

| Command                                   | Result                                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                | Prepare design assets and start the App Router locally                                                                    |
| `pnpm build:packages`                     | Build all five library packages (`pipiu`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) and browser bundles |
| `pnpm build`                              | Bundle all libraries and declarations, export the app to `apps/web/out` and check SSR package imports in Node             |
| `pnpm lint`                               | ESLint across source, tests and tooling with zero warnings allowed                                                        |
| `pnpm typecheck`                          | Generate Next route types and check the workspaces, scripts and tests                                                     |
| `pnpm test`                               | Run Vitest for the engine, Node imports, peer boundaries and token generation                                             |
| `pnpm test:e2e`                           | Build, serve the export and both audio tools on ports 4173 and 4174, then test Chromium, Firefox and WebKit               |
| `pnpm waveforms`                          | Regenerate the static waveform cache with Chromium while `pnpm audio` is running                                          |
| `pnpm format` / `pnpm format:check`       | Apply or check Prettier while preserving the approved design files                                                        |
| `python3 docs/components/sync.py --check` | Verify both offline proofs against the design sources                                                                     |

Install browsers once per Playwright version with `pnpm exec playwright install --only-shell chromium firefox webkit`. On Linux add `--with-deps` for missing system libraries. The [CI workflow](.github/workflows/ci.yml) runs the checks on pushes and pull requests. For a manual static preview after building, run `python3 -m http.server 4173 --bind 127.0.0.1 --directory apps/web/out` and open [the export](http://127.0.0.1:4173/). Stop the manual server before the browser suite. To reuse the local audio review server during a test run, use `PIPIU_REUSE_AUDIO=1 pnpm test:e2e` after rebuilding the harness from this checkout.

The [architecture](docs/ARCHITECTURE.md) describes the static routes, waveform cache and validation. The [engine guide](docs/ENGINE.md#react-adapter) documents the private React adapter. Code is [MIT licensed](LICENSE). See [separate permissions](docs/LICENSING.md) for exported audio, branding, mascot and fonts.

## Customize a sound

On [Home](http://127.0.0.1:3000/), tap any of the 24 sounds. Lower, Original and Higher replay the selection and update the JavaScript and WAV together. Pitch comparisons are temporary. Playground opens the chosen sound with its own saved settings.

Open [Bubble](http://127.0.0.1:3000/playground/?sound=bubble), lower its pitch and press Play. Play original lets you compare with the preset. Expand Advanced to change the waveform or envelope. Edits stay in this browser by preset. Reset clears the selected preset’s saved overrides.

Copy a JavaScript, TypeScript or React example for use with the unpublished workspace packages. Download WAV saves mono, 16-bit PCM at 44.1 kHz for direct use in projects. The file uses Sound volume even while previews are muted. Library downloads always use the approved preset settings. See the [audio API](docs/ENGINE.md#offline-rendering-and-wav).

## Project guide

| Read                                                  | For                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| [Product requirements](docs/PRD.md)                   | User journeys, release scope and acceptance tests            |
| [Branding](docs/BRANDING.md)                          | Wordmark, bird, tone and reference study                     |
| [Design system](docs/DESIGN_SYSTEM.md)                | Approved foundations, design tokens and Figma handoff        |
| [Component specifications](docs/components/README.md) | Seven groups, interaction states and validation results      |
| [Page review](docs/pages/README.md)                   | Four routes, interaction walkthrough and validation evidence |
| [Sound guidelines](docs/SOUND_GUIDELINES.md)          | The 24 sound briefs, synthesis and listening tests           |
| [Architecture](docs/ARCHITECTURE.md)                  | Package boundaries, browser limits and audio lifecycle       |
| [Roadmap](docs/ROADMAP.md)                            | Ordered phases and exit criteria                             |
| [Decision log](docs/DECISIONS.md)                     | Rationale, assumptions and questions for the owner           |
| [Agent guide](AGENTS.md)                              | Working agreements for contributors using AI                 |
