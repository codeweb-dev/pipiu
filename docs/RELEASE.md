# Release & Launch Checklist

Version `0.1.0` of all five public sound packages ([`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core), [`@pipiu/react`](https://www.npmjs.com/package/@pipiu/react), [`@pipiu/next`](https://www.npmjs.com/package/@pipiu/next), [`@pipiu/vue`](https://www.npmjs.com/package/@pipiu/vue), and [`@pipiu/nuxt`](https://www.npmjs.com/package/@pipiu/nuxt)) is **published and live on npm**. The workspace root, website (`apps/web`), internal UI primitives (`packages/ui`), internal animated icons, and development tools remain `"private": true`.

> For the published `v0.1.0` package record, verified CDN URLs, copy-ready `v0.1.0` GitHub Release notes, future patch notes, and future release workflow, see **[`NPM_RELEASE.md`](../NPM_RELEASE.md)**.

## 1. Completed `0.1.0` Publication & Website Launch Preparation

- Published all five scoped sound packages (`@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) at version `0.1.0` under the MIT License with GitHub Sponsors funding metadata (`https://github.com/sponsors/codeweb-dev`) and resolved `^0.1.0` dependency/peer ranges.
- Verified live HTTP `200` browser-compatible CDN bundles on jsDelivr and unpkg:
  - ESM: `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs` and `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
  - Global (`window.Pipiu`): `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js` and `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.global.js`
- Removed unpublished and release-pending package notices across the website, `/docs/`, `/docs/<id>.md` (Copy Page, View as Markdown, Open in ChatGPT, Open in Claude), Home FAQ, Playground/Home code exports, `/agents.md`, `/llms.txt`, `/llms-full.txt`, `README.md`, `CHANGELOG.md`, `NPM_RELEASE.md`, and `PRODUCTION_READINESS.md`.
- Added official npm links across website, docs, and AI guides, plus dynamic npm version and download badges to `README.md`.
- Kept workspace root, `apps/web`, `packages/ui`, and all 24 internal animated SVG sound icons strictly private.

## 2. Owner Actions Required for Final Website Launch

1. **Personally review & test the website** (audio, spatial positioning, code exports, Docs AI actions, CDN bundles, and responsive layout).
2. **Configure production website domain** (`NEXT_PUBLIC_SITE_URL`) and optional search verification tokens in Vercel before deploying `apps/web`.
3. **Commit, tag `v0.1.0`, and publish GitHub Release** using the copy-ready release notes in [`NPM_RELEASE.md`](../NPM_RELEASE.md).
4. **Optional legal confirmations**: confirm whether to keep `Copyright (c) 2026 Pipiu contributors` or name a specific copyright holder in `LICENSE`, whether to add an explicit visual-asset exclusion notice in root `LICENSE`, final standalone raw WAV resale/attribution terms in `docs/LICENSING.md`, and whether `docs/pipiu-icons.md` stays tracked in the repository.
