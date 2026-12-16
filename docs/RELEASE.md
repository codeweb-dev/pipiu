# Release & Publication Checklist

All five workspace sound packages (`pipiu`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) currently remain `"private": true` at version `0.1.0`. Do not publish packages or deploy publicly without explicit owner authorization.

## 1. Owner Approvals Required Before Publishing

1. Confirm npm package names and scope ownership (`pipiu`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`).
2. Confirm the copyright holder name in `LICENSE` (`Copyright (c) 2026 Pipiu contributors` vs. owner name) and whether to add an explicit exclusion notice for website-specific visual assets (`brand/` and `apps/web/components/sound-icons/` + `apps/web/styles/sound-icons.css`) in root `LICENSE`.
3. Finalize standalone audio pack/raw WAV resale and attribution terms in `docs/LICENSING.md`, `/license/`, and `/terms/`.
4. Confirm whether `docs/pipiu-icons.md` should stay tracked in the repository or be moved to a private/gitignored location for personal use.
5. Confirm production website domain (`NEXT_PUBLIC_SITE_URL`) and search engine verification tokens.

## 2. Package Publication Steps (When Authorized)

1. Remove `"private": true` only on the approved publishable sound packages (`packages/core`, `packages/react`, `packages/next`, `packages/vue`, `packages/nuxt`). Keep `"private": true` on root, `apps/web`, and `packages/ui`.
2. Bump versions consistently across package manifests, update `CHANGELOG.md` from `[Unreleased]` to the release tag (e.g. `[0.1.0] - YYYY-MM-DD`), and prepend the corresponding release entry in `apps/web/lib/releases.ts` (updating `currentWorkspacePackages` if versions or privacy flags changed).
3. Build and validate every package:
   ```sh
   pnpm build:packages
   pnpm typecheck
   pnpm lint
   pnpm format:check
   pnpm build
   ```
4. Inspect packed tarballs with `pnpm --filter <pkg> pack --dry-run` to confirm only `dist/` and `README.md` (plus `LICENSE` if included) are packed and no secrets or `.env` files appear.
5. Publish with `pnpm -r publish --access public` (pnpm automatically rewrites `"workspace:*"` peer/dependency ranges to exact versions during `pnpm publish`).
6. Tag the release in git (`git tag v0.1.0`) and create a GitHub Release with notes from `CHANGELOG.md`.
7. Only after real npm publication is verified, update CDN/install examples if desired.
