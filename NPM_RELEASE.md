# Pipiu npm Release Record & Runbook (`v0.1.1` prepared, `v0.1.0` published)

Release record for Pipiu's published `v0.1.0` packages and prepared `v0.1.1` patch release under npm account **`allenlabrague`**, plus CDN paths, official GitHub Release notes, and instructions for future releases.

- **Prepared release version:** `0.1.1` (prepared locally on `2026-12-19`, pending owner approval to publish)
- **Current published version on npm:** `0.1.0` (published & confirmed on npm on `2026-12-17`)
- **npm account:** `allenlabrague`
- **npm scope:** `@pipiu`
- **GitHub repository:** https://github.com/codeweb-dev/pipiu
- **Funding URL:** https://github.com/sponsors/codeweb-dev
- **Package manager:** `pnpm@12.29.0` (Node.js `22.18+`)

> **Important for future releases:** Always publish with **`pnpm`** (not raw `npm publish` inside individual package folders). `pnpm publish` automatically rewrites `"workspace:^"` to `"^x.y.z"` and `"workspace:*"` to `"x.y.z"` inside the uploaded package manifests.

---

## 0. Prepared `v0.1.1` Release (Pending Owner Approval)

The five public packages are bumped locally to **`0.1.1`** with `"workspace:^"` / `"workspace:*"` preserved in the workspace manifests (`pnpm publish` rewrites `"workspace:^"` to `"^0.1.1"`). Expected CDN URLs once published (not yet live until publication):

- ESM: `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.mjs` and `https://unpkg.com/@pipiu/core@0.1.1/dist/browser/pipiu.mjs`
- Global (`window.Pipiu`): `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.global.js` and `https://unpkg.com/@pipiu/core@0.1.1/dist/browser/pipiu.global.js`

### Official Copy-Ready GitHub Release Notes (`v0.1.1`)

```markdown
## Pipiu v0.1.1: Audio Engine Reliability and Performance Audit

Patch release improving Web Audio lifecycle reliability, browser recovery, spatial mode configurability, and node cleanup while preserving all 24 existing sound presets and public APIs.

### Release notes

- Fixed concurrent `AudioContext` unlocking by deduplicating pending `resume()` calls behind a shared promise, preventing synchronous `statechange` re-entrancy races, and upgrading stalled non-gesture attempts when a trusted user gesture arrives.
- Improved audio recovery after browser interruptions (`suspended`, `"interrupted"`, `closed`, `visibilitychange`, `pagehide`, and bfcache `pageshow`) with immediate pending-unlock settlement and no delayed playback of interrupted cues.
- Added configurable `"hrtf"` (default), `"stereo"`, and `"off"` spatial audio modes (`Configuration.spatialMode`, `SpatialOptions.mode`, and `data-pipiu-spatial`), skipping element geometry reads when disabled.
- Improved audio node cleanup and polyphony management with idempotent release, once-per-context `AudioListener` caching, lazy compensation gain allocation, partial-branch disconnect on setup failure, and zero master gain when muted.
- Fixed negative gain ramps when stopping or rebalancing delayed voices (`delay > 0`) before their scheduled start time, and guarded `source.stop()` calls during cleanup.
- Preserved all 24 original sound presets, their sound quality, and offline WAV export at 44.1 kHz and 48 kHz.
- Improved browser compatibility handling for `navigator.userActivation`, legacy `webkitAudioContext` constructor options and void `resume()` calls, and unhandled promise rejection prevention.

### Verification note

Automated mocked Web Audio regression tests (`packages/core/tests/engine.test.mjs`), documentation checks, formatting, ESLint, TypeScript checks, production builds, and npm publish dry runs pass. Real-device testing on physical iOS Safari and Android devices remains recommended to confirm hardware autoplay, silent-switch, interruption recovery, and overlapping-voice performance.
```

---

## 1. Published `v0.1.0` Packages & Private Workspace Boundary

All five scoped sound packages below are publicly available on npm at version **`0.1.0`** under the MIT License with verified registry metadata (`funding: https://github.com/sponsors/codeweb-dev` and resolved `^0.1.0` ranges):

| Package                                                      | Version | Status    | Workspace Path   | Published Dependencies / Peers                                                                                         |
| ------------------------------------------------------------ | ------- | --------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------- |
| [`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core)   | `0.1.0` | Published | `packages/core`  | None (zero dependencies; ships `dist/browser/pipiu.mjs` and `dist/browser/pipiu.global.js` for CDN use)                |
| [`@pipiu/react`](https://www.npmjs.com/package/@pipiu/react) | `0.1.0` | Published | `packages/react` | Peers: `@pipiu/core@^0.1.0`, `react@^18.0.0 \|\| ^19.0.0`                                                              |
| [`@pipiu/next`](https://www.npmjs.com/package/@pipiu/next)   | `0.1.0` | Published | `packages/next`  | Dependency: `@pipiu/react@^0.1.0`; Peers: `@pipiu/core@^0.1.0`, `react@^18.0.0 \|\| ^19.0.0`, optional `next@>=14.0.0` |
| [`@pipiu/vue`](https://www.npmjs.com/package/@pipiu/vue)     | `0.1.0` | Published | `packages/vue`   | Peers: `@pipiu/core@^0.1.0`, `vue@^3.3.0`                                                                              |
| [`@pipiu/nuxt`](https://www.npmjs.com/package/@pipiu/nuxt)   | `0.1.0` | Published | `packages/nuxt`  | Peers: `@pipiu/core@^0.1.0`, `vue@^3.3.0`, optional `nuxt@^3.0.0 \|\| ^4.0.0`                                          |

The following remain strictly **`"private": true`** and are never published to npm:

- Workspace root (`package.json`, `pipiu-workspace`)
- Website (`apps/web`, `@pipiu/web`), including all 24 internal animated SVG sound icons (`apps/web/components/sound-icons/` and `apps/web/styles/sound-icons.css`)
- Internal UI primitives (`packages/ui`, `@pipiu/ui`)
- Development tools, brand masters, and internal documentation (`tools/`, `brand/`, `docs/pipiu-icons.md`, root `AGENTS.md`)

---

## 2. Verified Live CDN Paths (`@pipiu/core@0.1.0`)

Verified HTTP `200` browser-compatible CDN endpoints (zero external imports, `Access-Control-Allow-Origin: *`):

- **Native ES Module (`<script type="module">`):**
  - jsDelivr: `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
  - unpkg: `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
- **Global IIFE (`window.Pipiu`, `<script>`):**
  - jsDelivr: `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js` (also default at `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0`)
  - unpkg: `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.global.js` (also redirected from `https://unpkg.com/@pipiu/core@0.1.0`)

---

## 3. Git Tag & Official GitHub Release (`v0.1.0`)

After personally reviewing the website launch changes and committing on `main`, create and push the `v0.1.0` tag:

```sh
git tag -a v0.1.0 -m "Release v0.1.0"
git push origin main
git push origin v0.1.0
```

Then publish the GitHub Release for tag `v0.1.0` at https://github.com/codeweb-dev/pipiu/releases/new using the official release notes below.

---

## 4. Official Copy-Ready GitHub Release Notes (`v0.1.0`)

````markdown
## Pipiu v0.1.0: First Official Public Release

**Little sounds. Big feelings.**

Pipiu is a free, open-source UI sound library featuring **24 procedurally synthesized, ASMR-inspired UI sounds**, **native Web Audio spatial audio**, real-time customization, and offline **16-bit PCM WAV export**, created by [Allen Labrague](https://www.madebyallen.fun/).

> Pipiu provides UI sounds, not icons. Pair Pipiu sounds with any icon library, button, or custom interface component.

### Official npm Packages (`0.1.0`)

| Package                                                      | Install                                |
| ------------------------------------------------------------ | -------------------------------------- |
| [`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core)   | `npm install @pipiu/core`              |
| [`@pipiu/react`](https://www.npmjs.com/package/@pipiu/react) | `npm install @pipiu/core @pipiu/react` |
| [`@pipiu/next`](https://www.npmjs.com/package/@pipiu/next)   | `npm install @pipiu/core @pipiu/next`  |
| [`@pipiu/vue`](https://www.npmjs.com/package/@pipiu/vue)     | `npm install @pipiu/core @pipiu/vue`   |
| [`@pipiu/nuxt`](https://www.npmjs.com/package/@pipiu/nuxt)   | `npm install @pipiu/core @pipiu/nuxt`  |

### No Build Step (CDN)

```html
<button data-pipiu-sound="pop">Pop</button>
<script type="module">
  import { bindSounds } from "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs"
  bindSounds(document)
</script>
```
````

Also available via unpkg (`https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`) and as a classic `window.Pipiu` global script (`dist/browser/pipiu.global.js`).

### Highlights

- **24 procedural ASMR-inspired UI sounds** across 6 categories (`Interaction`, `Feedback`, `Navigation`, `Controls`, `Delight`, `Communication`) with zero external audio files.
- **Native spatial audio by default** via Web Audio `HRTF` `PannerNode` with automatic `StereoPannerNode`, equal-power matrix, and distance-gain fallbacks, plus `spatialFromInteraction()`, `spatialFromElement()`, and `spatialFromScreen()`.
- **Tree-shakeable single-sound imports** via `@pipiu/core/sounds/<id>` and `createSoundPlayer()`.
- **SSR-safe framework adapters** for React 18/19 (`@pipiu/react`), Next.js App & Pages Router (`@pipiu/next`), Vue 3 (`@pipiu/vue`), and Nuxt 3/4 (`@pipiu/nuxt`).
- **Standalone browser CDN bundles** inside `@pipiu/core`: minified `dist/browser/pipiu.mjs` (ES module) and `dist/browser/pipiu.global.js` (`window.Pipiu` IIFE).
- **Offline 16-bit PCM WAV export** at `44.1 kHz` and `48 kHz` (`renderSound`, `encodeWav`, `exportWav`) sharing the exact same scheduler as live playback.

### Support Pipiu

If Pipiu improves your product, consider supporting ongoing sound design, spatial audio R&D, and framework maintenance on [GitHub Sponsors](https://github.com/sponsors/codeweb-dev).

````

---

## 5. Package Notes from `0.1.0` Addressed / Remaining for `0.1.1+`

1. **npmjs.com README refresh (included in `0.1.1`):** Repository `packages/*/README.md` files now use jsDelivr/unpkg CDN URLs (`@pipiu/core@0.1.1`) and official npmjs.com cross-links, taking effect on npmjs.com when `0.1.1` is published.
2. **Nuxt `modules` option (optional future enhancement):** `pipiuNuxtModule` in `@pipiu/nuxt` currently provides `{ meta, defaults, createPlugin }` rather than a Nuxt Kit `setup()` hook. Registering via `plugins: ["@pipiu/nuxt/plugin"]` or `createPipiuNuxtPlugin()` remains the supported setup in `0.1.1`; adding a Nuxt Kit `setup()` hook can be considered for `0.1.x` / `0.2.0`.

---

## 6. Instructions for Future Releases

### Semantic Versioning Guide

- **Patch (`0.1.x`)**: Bug fixes, acoustic polish without breaking APIs, TypeScript declaration fixes, or package README updates. Because adapters peer-depend on `"@pipiu/core": "^0.1.0"`, patch releases of `@pipiu/core` remain compatible with existing `0.1.x` adapters.
- **Minor (`0.x.0`)**: New sounds, new additive APIs/options, or pre-1.0 breaking changes. Bump all five public packages together when updating `0.x.0` so `"workspace:^"` resolves cleanly across the entire suite.
- **Major (`1.0.0+`)**: Stable public API release or breaking changes after `1.0.0`.

### Package Publishing Order

Publish in dependency order so downstream packages resolve already-published registry versions:

1. **`@pipiu/core`** (`packages/core`)
2. **`@pipiu/react`** (`packages/react`)
3. **`@pipiu/next`** (`packages/next`)
4. **`@pipiu/vue`** (`packages/vue`)
5. **`@pipiu/nuxt`** (`packages/nuxt`)

### Step-by-Step Update Workflow

1. **Bump `"version"`** in the `package.json` files of the packages being released (`packages/{core,react,next,vue,nuxt}/package.json`).
2. **Sync version & CDN references in docs & metadata:**
   - Move items from `## [Unreleased]` to `## [x.y.z] - YYYY-MM-DD` in `CHANGELOG.md`.
   - Update version and pinned CDN URL references (`@pipiu/core@x.y.z`) in `README.md`, `packages/*/README.md`, `apps/web/lib/site.ts`, `apps/web/lib/sounds.ts`, `apps/web/components/home-developer.tsx`, `apps/web/lib/docs-content.ts`, `apps/web/public/agents.md`, `apps/web/public/llms.txt`, `apps/web/public/llms-full.txt`, `docs/API_REFERENCE.md`, and `apps/web/lib/structured-data.ts`.
   - Keep `packages/*/LICENSE` identical to root `LICENSE` if the root license is ever updated.
3. **Build, inspect archives, and verify static checks:**
   ```sh
   pnpm build:packages
   pnpm --filter @pipiu/web prepare:assets
   pnpm docs:check
   pnpm format:check
   pnpm lint
   pnpm typecheck
   pnpm build
````

Inspect packed tarballs before publishing (`pnpm --filter <pkg> pack --dry-run`) to confirm no private files, secrets, internal docs, or unresolved `workspace:` ranges are included. 4. **Authenticate and publish cleanly from `main`** with `pnpm`:

```sh
npm whoami
pnpm build:packages
pnpm -r publish --access public
```

For prereleases (e.g. `0.2.0-beta.1`), always specify a dist-tag so `latest` is not overwritten:

```sh
pnpm -r publish --access public --tag next
```

5. **Verify registry manifests & CDN endpoints:**
   ```sh
   npm view @pipiu/core name version license funding dist-tags
   npm view @pipiu/react name version peerDependencies
   npm view @pipiu/next name version dependencies peerDependencies
   npm view @pipiu/vue name version peerDependencies
   npm view @pipiu/nuxt name version peerDependencies
   ```
6. **Tag and push:**
   ```sh
   git tag -a vx.y.z -m "Release vx.y.z"
   git push origin main
   git push origin vx.y.z
   ```
7. **Handling a bad publish:** npm restricts `npm unpublish` (disallowed after 72 hours or once depended on). If a published version has a bug, publish a new patch release immediately and optionally deprecate the faulty version:
   ```sh
   npm deprecate <pkg>@<bad-version> "Deprecated due to <reason>. Please upgrade to <fixed-version>."
   ```
