# Release & Publication Checklist

Version `0.1.0` of the five public sound packages (`pipiu`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) is prepared for initial public npm release (manual publication pending owner execution). The workspace root, website (`apps/web`), internal UI primitives (`packages/ui`), internal animated icons, and development tools remain `"private": true`.

> For the exact manual publication commands, dependency publishing order, post-publish verification, copy-ready `v0.1.0` GitHub Release notes, and future update workflow, see **[`NPM_RELEASE.md`](../NPM_RELEASE.md)**.

## 1. Completed `0.1.0` Package Preparation

- Removed `"private": true` only from `packages/core`, `packages/react`, `packages/next`, `packages/vue`, and `packages/nuxt`, keeping root, `apps/web`, and `packages/ui` private.
- Configured `"publishConfig": { "access": "public" }`, normalized `repository` metadata, official funding URL (`https://github.com/sponsors/codeweb-dev`), `LICENSE` files, `README.md` install guides, and `"files": ["dist", "README.md", "LICENSE"]` on all five public packages.
- Switched published internal dependency/peer ranges to `"workspace:^"` so `pnpm publish` resolves them cleanly to `"^0.1.0"`.
- Configured `"unpkg"` and `"jsdelivr"` entries on `pipiu` pointing to `./dist/browser/pipiu.global.js` alongside `./dist/browser/pipiu.mjs` for CDN usage.
- Updated `@pipiu/nuxt` declarations to use structural `PipiuNuxtApp` / `PipiuNuxtPlugin` types with zero nonexistent `'nuxt'` imports.
- Built all five packages, inspected packed tarballs to verify contents and resolved manifests, and synced documentation (`README.md`, `apps/web/public/agents.md`, `apps/web/public/llms.txt`, `apps/web/public/llms-full.txt`, `docs/API_REFERENCE.md`, `/docs/`, `CHANGELOG.md`, and `NPM_RELEASE.md`).

## 2. Owner Actions Required for Publication & Website Launch

1. **Publish `0.1.0` manually to npm** under `allenlabrague` following [`NPM_RELEASE.md`](../NPM_RELEASE.md) (after verifying `pipiu` and `@pipiu` npm scope ownership).
2. **Confirm remaining legal/licensing notices** (optional before/after initial release): whether to keep `Copyright (c) 2026 Pipiu contributors` or name a specific copyright holder in `LICENSE`, whether to add an explicit visual-asset exclusion notice in root `LICENSE`, final standalone raw WAV resale/attribution terms in `docs/LICENSING.md`, and whether `docs/pipiu-icons.md` stays tracked in the repository.
3. **Configure production website domain** (`NEXT_PUBLIC_SITE_URL`) and optional search verification tokens before deploying `apps/web`.
4. **Update post-publication status copy** in `README.md`, `agents.md`, `llms.txt`, `llms-full.txt`, `docs/API_REFERENCE.md`, `/docs/`, and `CHANGELOG.md` once `0.1.0` is confirmed live on npm.
