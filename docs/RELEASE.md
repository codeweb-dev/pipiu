# Release & Launch Checklist

Version `0.1.0` of all five public sound packages ([`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core), [`@pipiu/react`](https://www.npmjs.com/package/@pipiu/react), [`@pipiu/next`](https://www.npmjs.com/package/@pipiu/next), [`@pipiu/vue`](https://www.npmjs.com/package/@pipiu/vue), and [`@pipiu/nuxt`](https://www.npmjs.com/package/@pipiu/nuxt)) is **published and live on npm**. Version `0.1.1` is **prepared locally** and awaiting owner approval to commit, publish, tag, and verify live CDN endpoints. The workspace root, website (`apps/web`), internal UI primitives (`packages/ui`), internal animated icons, and development tools remain `"private": true`.

> For the `v0.1.1` release preparation, published `v0.1.0` package record, release notes, and publishing workflow, see **[`NPM_RELEASE.md`](../NPM_RELEASE.md)**.

## 1. Prepared `0.1.1` Release (Pending Publication)

- Bumped `@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, and `@pipiu/nuxt` from `0.1.0` to `0.1.1` while keeping `"workspace:^"` and `"workspace:*"` internal references intact (`pnpm publish` rewrites `"workspace:^"` to `"^0.1.1"`).
- Moved the 16-case `@pipiu/core` audio engine regression suite to `packages/core/tests/engine.test.mjs` and wired `pnpm test`.
- Updated READMEs, documentation, CDN URLs (`@pipiu/core@0.1.1`), website metadata, and `agents.md` while preserving historical `0.1.0` changelog entries.
- Pending owner action after approval: publish with `pnpm -r publish --access public`, verify registry manifests and live `0.1.1` CDN URLs, tag `v0.1.1`, push, and publish the GitHub Release.
- Pending physical-device testing: verify real autoplay, interruption recovery, silent-switch handling, and HRTF vs stereo vs off performance on physical iOS Safari and Android devices.

## 2. Completed `0.1.0` Publication & Website Launch Preparation

- Published all five scoped sound packages (`@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) at version `0.1.0` under the MIT License with GitHub Sponsors funding metadata (`https://github.com/sponsors/codeweb-dev`) and resolved `^0.1.0` dependency/peer ranges.
- Verified live HTTP `200` browser-compatible CDN bundles on jsDelivr and unpkg:
  - ESM: `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs` and `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
  - Global (`window.Pipiu`): `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js` and `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.global.js`
- Removed unpublished and release-pending package notices across the website, `/docs/`, `/docs/<id>.md` (Copy Page, View as Markdown, Open in ChatGPT, Open in Claude), Home FAQ, Playground/Home code exports, `/agents.md`, `/llms.txt`, `/llms-full.txt`, `README.md`, `CHANGELOG.md`, and `NPM_RELEASE.md`.
- Added official npm links across website, docs, and AI guides, plus dynamic npm version and download badges to `README.md`.
- Kept workspace root, `apps/web`, `packages/ui`, and all 24 internal animated SVG sound icons strictly private.

## 2. Owner Actions Required for Final Website Launch

1. **Personally review & test the website** (audio, spatial positioning, code exports, Docs AI actions, CDN bundles, and responsive layout).
2. **Configure production website domain** (`NEXT_PUBLIC_SITE_URL`) and optional search verification tokens in Vercel before deploying `apps/web`.
3. **Commit, tag `v0.1.0`, and publish GitHub Release** using the copy-ready release notes in [`NPM_RELEASE.md`](../NPM_RELEASE.md).
4. **Optional legal confirmations**: confirm whether to keep `Copyright (c) 2026 Pipiu contributors` or name a specific copyright holder in `LICENSE`, whether to add an explicit visual-asset exclusion notice in root `LICENSE`, final standalone raw WAV resale/attribution terms in `docs/LICENSING.md`, and whether `docs/pipiu-icons.md` stays tracked in the repository.
