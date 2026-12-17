# Contributing to Pipiu

Thank you for your interest in contributing to Pipiu.

## Community, issues, and feedback

- **Questions, feature requests, sound suggestions, and general feedback:** Start or join a conversation in [GitHub Discussions](https://github.com/codeweb-dev/pipiu/discussions).
- **Reproducible bugs:** Report the affected package or route, browser/OS details, and clear reproduction steps in [GitHub Issues](https://github.com/codeweb-dev/pipiu/issues).
- **Security vulnerabilities:** Report privately via [GitHub Security Advisories](https://github.com/codeweb-dev/pipiu/security/advisories/new) (see [SECURITY.md](SECURITY.md)).

## Prerequisites

- **Node.js** `22.18+` (or `^24.11.0 || >=26.0.0`)
- **pnpm** `12.29.0`
- **Python 3** with Pillow (optional, only needed to regenerate favicons and app icons via `apps/web/scripts/generate-brand-assets.py`)

## Getting started

```sh
pnpm install --frozen-lockfile
pnpm build:packages
pnpm dev
```

## Workspace structure

- `packages/core` (`@pipiu/core`): Framework-independent audio engine, 24 sound presets, spatializer, DOM helpers, WAV export, and browser bundles. Keep free of React or UI dependencies.
- `packages/react` (`@pipiu/react`): React 18/19 hooks, provider, and components.
- `packages/next` (`@pipiu/next`): SSR-safe Next.js providers and route cleanup.
- `packages/vue` (`@pipiu/vue`): Vue 3 plugin, composables, directive, and components.
- `packages/nuxt` (`@pipiu/nuxt`): SSR-safe Nuxt 3/4 plugin, module, and composables.
- `packages/ui` (`@pipiu/ui`): Internal UI primitives, canonical design tokens (`packages/ui/src/tokens/`), and self-hosted Geist fonts (`packages/ui/src/fonts/`).
- `apps/web` (`@pipiu/web`): Statically exported Next.js website (`output: "export"`), including internal animated sound icons used to demonstrate each cue.
- `brand/`: Canonical brand SVGs, favicons, social preview cards, and [brand guidelines](brand/BRAND_GUIDELINES.md).

## Conventions and rules

1. **Preserve the design & audio identity:** Keep the monochrome light-mode-only aesthetic, Geist `16px` Medium `500` typography (`600` emphasis), `Geist Mono` for code, all 24 sounds, native spatial audio, and the website's 24 internal animated sound icons. Do not expose the website icons as a public icon package.
2. **Never auto-play or import-init audio:** Audio contexts may only initialize inside explicit user gesture handlers. Keep all package imports SSR-safe.
3. **Accessibility first:** Every sound-triggered interaction must remain usable via keyboard and screen reader without requiring audio perception. Respect `prefers-reduced-motion` and the global Sound on/off control.
4. **Canonical design & brand sources:** Edit tokens in `packages/ui/src/tokens/tokens.json` and `packages/ui/src/tokens/component-tokens.json`, and brand masters in `brand/`. Never edit generated files in `apps/web/public/` or `packages/ui/src/tokens/generated.css` by hand.
5. **Licensing:** Source code is MIT-licensed (`LICENSE`), while exported audio, fonts, and brand identity have separate permissions ([docs/LICENSING.md](docs/LICENSING.md)). Never commit restricted fonts or third-party copied sounds/assets.

## Before opening a pull request

Run the static verification checks locally:

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm docs:check
```
