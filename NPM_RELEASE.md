# Pipiu npm Release Runbook (`v0.1.0`)

Manual release guide for publishing Pipiu's five public sound packages to npm under account **`allenlabrague`**.

- **Release version:** `0.1.0`
- **npm account:** `allenlabrague`
- **npm scope:** `@pipiu`
- **GitHub repository:** https://github.com/codeweb-dev/pipiu
- **Funding URL:** https://github.com/sponsors/codeweb-dev
- **Package manager:** `pnpm@12.29.0` (Node.js `22.18+`)

> **Important:** Always publish with **`pnpm`** (not raw `npm publish` inside individual package folders). `pnpm publish` automatically rewrites `"workspace:^"` to `"^0.1.0"` and `"workspace:*"` to `"0.1.0"` inside the uploaded package manifests.

---

## 1. Public vs. Private Workspace Boundary

Only the five scoped sound library packages below are configured for public npm publication (`"publishConfig": { "access": "public" }`, no `"private": true`). The core package is scoped as `@pipiu/core` to keep the package family consistent under `@pipiu/*` and avoid npm's unscoped name-similarity rejections (`pinia`, `qiniu`).

| Package        | Workspace Path   | Version | npm Visibility | Published Workspace Dependencies / Peers                                                                               |
| -------------- | ---------------- | ------- | -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `@pipiu/core`  | `packages/core`  | `0.1.0` | Public         | None (zero dependencies; ships `dist/browser/pipiu.mjs` and `dist/browser/pipiu.global.js` for CDN use)                |
| `@pipiu/react` | `packages/react` | `0.1.0` | Public         | Peers: `@pipiu/core@^0.1.0`, `react@^18.0.0 \|\| ^19.0.0`                                                              |
| `@pipiu/next`  | `packages/next`  | `0.1.0` | Public         | Dependency: `@pipiu/react@^0.1.0`; Peers: `@pipiu/core@^0.1.0`, `react@^18.0.0 \|\| ^19.0.0`, optional `next@>=14.0.0` |
| `@pipiu/vue`   | `packages/vue`   | `0.1.0` | Public         | Peers: `@pipiu/core@^0.1.0`, `vue@^3.3.0`                                                                              |
| `@pipiu/nuxt`  | `packages/nuxt`  | `0.1.0` | Public         | Peers: `@pipiu/core@^0.1.0`, `vue@^3.3.0`, optional `nuxt@^3.0.0 \|\| ^4.0.0`                                          |

The following remain strictly **`"private": true`** and are never published to npm:

- Workspace root (`package.json`, `pipiu-workspace`)
- Website (`apps/web`, `@pipiu/web`), including all 24 internal animated SVG sound icons (`apps/web/components/sound-icons/` and `apps/web/styles/sound-icons.css`)
- Internal UI primitives (`packages/ui`, `@pipiu/ui`)
- Development tools, listening harness, tests, brand masters, and internal documentation (`tools/`, `tests/`, `brand/`, `docs/pipiu-icons.md`, root `AGENTS.md`)

---

## 2. One-Time Pre-Flight Checks (Owner Action)

Before publishing version `0.1.0` for the first time:

1. **Authenticate to npm locally** (never paste tokens into files, scripts, or chat):
   ```sh
   npm login
   npm whoami
   ```
   Confirm `npm whoami` prints `allenlabrague`.
2. **Verify `@pipiu` npm scope ownership:**
   - Ensure the `@pipiu` npm organization/scope exists and grants publish access to `allenlabrague` for `@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, and `@pipiu/nuxt`.
3. **Commit release preparation changes cleanly on `main`** (pnpm checks git status before publishing unless `--no-git-checks` is passed).
4. **Run final local verification and archive inspection** from the repository root:
   ```sh
   pnpm build:packages
   pnpm docs:check
   python3 docs/components/sync.py --check
   pnpm format:check
   pnpm lint
   pnpm typecheck
   pnpm build
   ```
   Optional dry-run tarball preview (verifies `files` allowlist and resolved `package.json` without uploading):
   ```sh
   pnpm --filter @pipiu/core pack --dry-run
   pnpm --filter @pipiu/react pack --dry-run
   pnpm --filter @pipiu/next pack --dry-run
   pnpm --filter @pipiu/vue pack --dry-run
   pnpm --filter @pipiu/nuxt pack --dry-run
   ```

---

## 3. Package Publishing Order (`0.1.0`)

Publish in dependency order so downstream packages resolve already-published registry versions:

1. **`@pipiu/core`** (`packages/core`) — zero dependencies; peer dependency of all four adapters
2. **`@pipiu/react`** (`packages/react`) — peer-depends on `@pipiu/core`; runtime dependency of `@pipiu/next`
3. **`@pipiu/next`** (`packages/next`) — depends on `@pipiu/react`, peer-depends on `@pipiu/core`
4. **`@pipiu/vue`** (`packages/vue`) — peer-depends on `@pipiu/core`
5. **`@pipiu/nuxt`** (`packages/nuxt`) — peer-depends on `@pipiu/core`

---

## 4. Exact Manual Publication Commands (`v0.1.0`)

### Option A: Publish one package at a time in dependency order (Recommended for `0.1.0`)

Run from the repository root (`/Users/user/pipiu`). If your npm account enforces 2FA on publish, pass `--otp=<6-digit-code>` or complete the browser WebAuthn prompt when npm asks.

```sh
# 1. Confirm authentication and build fresh artifacts
npm whoami
pnpm build:packages

# 2. Publish core first
pnpm --filter @pipiu/core publish --access public

# 3. Publish React adapter before Next.js
pnpm --filter @pipiu/react publish --access public

# 4. Publish Next.js adapter (depends on @pipiu/react)
pnpm --filter @pipiu/next publish --access public

# 5. Publish Vue 3 adapter
pnpm --filter @pipiu/vue publish --access public

# 6. Publish Nuxt 3 / 4 adapter
pnpm --filter @pipiu/nuxt publish --access public
```

> If you intentionally publish from a branch other than `main` or before committing local edits, append `--no-git-checks` to each `pnpm ... publish` command.

### Option B: Single workspace command (Topological order)

`pnpm -r publish` automatically skips all `"private": true` packages and publishes the five public packages in topological dependency order:

```sh
pnpm build:packages
pnpm -r publish --access public
```

---

## 5. Post-Publication Verification & GitHub Release

### 5.1 Verify packages on the npm registry

```sh
npm view @pipiu/core@0.1.0 name version license funding dist-tags dependencies peerDependencies
npm view @pipiu/react@0.1.0 name version license funding dist-tags dependencies peerDependencies
npm view @pipiu/next@0.1.0 name version license funding dist-tags dependencies peerDependencies
npm view @pipiu/vue@0.1.0 name version license funding dist-tags dependencies peerDependencies
npm view @pipiu/nuxt@0.1.0 name version license funding dist-tags dependencies peerDependencies
```

Confirm that:

- Every package shows version `0.1.0`, license `MIT`, and funding `https://github.com/sponsors/codeweb-dev`.
- No `workspace:` specifier appears in `dependencies` or `peerDependencies` (should resolve to `^0.1.0`).

### 5.2 Verify clean consumer installation

Test installing from npm in a temporary directory outside this repository:

```sh
mkdir -p /tmp/pipiu-verify && cd /tmp/pipiu-verify
npm init -y
npm install @pipiu/core @pipiu/react @pipiu/next @pipiu/vue @pipiu/nuxt
node -e 'import("@pipiu/core").then((m) => console.log("catalog:", m.catalog.length))'
node -e 'import("@pipiu/core/sounds/bubble").then((m) => console.log("bubble:", m.bubble.id))'
```

### 5.3 Verify CDN browser bundles (after `@pipiu/core@0.1.0` is live)

Once `@pipiu/core@0.1.0` is live on npm, standard npm CDNs serve the built browser bundles automatically:

- **ESM module:** `@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
- **Global IIFE (`window.Pipiu`):** `@pipiu/core@0.1.0/dist/browser/pipiu.global.js` (also resolved via the `"jsdelivr"` and `"unpkg"` fields in `@pipiu/core`'s `package.json`)

### 5.4 Tag `v0.1.0` and create the GitHub Release

```sh
git tag -a v0.1.0 -m "Release v0.1.0"
git push origin main
git push origin v0.1.0
```

Then create a GitHub Release for tag `v0.1.0` at https://github.com/codeweb-dev/pipiu/releases/new using the release notes below.

After confirming npm publication is live, update the status notes in `README.md`, `apps/web/public/agents.md`, `apps/web/public/llms.txt`, `apps/web/public/llms-full.txt`, `docs/API_REFERENCE.md`, `apps/web/lib/docs-content.ts`, `apps/web/lib/faq.ts`, and `CHANGELOG.md` to reflect that `0.1.0` is published on npm, then run `pnpm --filter @pipiu/web prepare:assets` and `pnpm docs:check`.

---

## 6. Copy-Ready GitHub Release Notes (`v0.1.0`)

```markdown
## Pipiu v0.1.0 — First Official Public Release

**Little sounds. Big feelings.**

Pipiu is a free, open-source UI sound library featuring **24 procedurally synthesized UI sounds**, **native Web Audio spatial audio**, real-time customization, and offline **16-bit PCM WAV export**.

> Pipiu provides UI sounds, not icons. Pair Pipiu sounds with any icon library, button, or custom interface component.

### Published npm Packages

| Package        | Install                                |
| -------------- | -------------------------------------- |
| `@pipiu/core`  | `npm install @pipiu/core`              |
| `@pipiu/react` | `npm install @pipiu/core @pipiu/react` |
| `@pipiu/next`  | `npm install @pipiu/core @pipiu/next`  |
| `@pipiu/vue`   | `npm install @pipiu/core @pipiu/vue`   |
| `@pipiu/nuxt`  | `npm install @pipiu/core @pipiu/nuxt`  |

### Highlights

- **24 procedural UI sounds** across 6 categories (`Interaction`, `Feedback`, `Navigation`, `Controls`, `Delight`, `Communication`) with ASMR-inspired tactile sound design and zero external audio files.
- **Native spatial audio by default** via Web Audio `HRTF` `PannerNode` with automatic `StereoPannerNode`, equal-power matrix, and distance-gain fallbacks, plus `spatialFromInteraction()`, `spatialFromElement()`, and `spatialFromScreen()`.
- **Tree-shakeable single-sound imports** via `@pipiu/core/sounds/<id>` and `createSoundPlayer()`.
- **SSR-safe framework adapters** for React 18/19 (`@pipiu/react`), Next.js App & Pages Router (`@pipiu/next`), Vue 3 (`@pipiu/vue`), and Nuxt 3/4 (`@pipiu/nuxt`).
- **Browser & CDN-ready bundles** inside `@pipiu/core`: minified `dist/browser/pipiu.mjs` (ES module) and `dist/browser/pipiu.global.js` (`window.Pipiu` IIFE with `unpkg` and `jsdelivr` entry points).
- **Offline 16-bit PCM WAV export** at `44.1 kHz` and `48 kHz` (`renderSound`, `encodeWav`, `exportWav`) sharing the exact same scheduler as live playback.

### Support Pipiu

If Pipiu improves your product, consider supporting development on [GitHub Sponsors](https://github.com/sponsors/codeweb-dev).
```

---

## 7. Instructions for Future Releases

### Semantic Versioning Guide

- **Patch (`0.1.x`)**: Bug fixes, acoustic polish without breaking APIs, TypeScript declaration fixes, or documentation updates. Because adapters peer-depend on `"@pipiu/core": "^0.1.0"`, patch releases of `@pipiu/core` remain compatible with existing `0.1.x` adapters.
- **Minor (`0.x.0`)**: New sounds, new additive APIs/options, or pre-1.0 breaking changes. Bump all five public packages together when updating `0.x.0` so `"workspace:^"` resolves cleanly across the entire suite.
- **Major (`1.0.0+`)**: Stable public API release or breaking changes after `1.0.0`.

### Step-by-Step Update Workflow

1. **Bump `"version"`** in the `package.json` files of the packages being released (typically all five packages in `packages/{core,react,next,vue,nuxt}/package.json` to keep versions synchronized).
2. **Sync version references in docs & metadata:**
   - Move items from `## [Unreleased]` to `## [x.y.z] - YYYY-MM-DD` in `CHANGELOG.md`.
   - Update version references in `README.md`, `apps/web/public/agents.md`, `apps/web/public/llms.txt`, `apps/web/public/llms-full.txt`, `docs/API_REFERENCE.md`, `apps/web/lib/docs-content.ts`, and `apps/web/lib/structured-data.ts`.
   - Keep `packages/*/LICENSE` identical to root `LICENSE` if the root license is ever updated.
3. **Build, inspect archives, and verify static checks:**
   ```sh
   pnpm build:packages
   pnpm --filter @pipiu/web prepare:assets
   pnpm docs:check
   python3 docs/components/sync.py --check
   pnpm format:check
   pnpm lint
   pnpm typecheck
   pnpm build
   ```
   Inspect packed tarballs before publishing (`pnpm --filter <pkg> pack --dry-run`) to confirm no private files, secrets, internal docs, or unresolved `workspace:` ranges are included.
4. **Commit changes** on `main` and publish with `pnpm` in dependency order (`@pipiu/core` -> `@pipiu/react` -> `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) using `--access public`:
   - For stable releases:
     ```sh
     pnpm -r publish --access public
     ```
   - For prereleases (e.g. `0.2.0-beta.1`), always specify a dist-tag so `latest` is not overwritten:
     ```sh
     pnpm -r publish --access public --tag next
     ```
5. **Tag and push:**
   ```sh
   git tag -a vx.y.z -m "Release vx.y.z"
   git push origin main
   git push origin vx.y.z
   ```
6. **Handling a bad publish:** npm restricts `npm unpublish` (disallowed after 72 hours or once depended on). If a published version has a bug, publish a new patch release immediately and optionally deprecate the faulty version:
   ```sh
   npm deprecate <pkg>@<bad-version> "Deprecated due to <reason>. Please upgrade to <fixed-version>."
   ```
