# Pipiu Brand Guidelines

**Product:** Pipiu  
**Tagline:** Little sounds. Big feelings.  
**Creator:** Allen Labrague  
**Visual Identity:** Minimalist monochrome, light-mode only

---

## 1. Brand Assets Inventory

All canonical brand files live in `/brand/` at the repository root and are synced into `apps/web/public/` during development and build via `apps/web/scripts/prepare.ts`. Favicons and app icons can be regenerated with `python3 apps/web/scripts/generate-brand-assets.py`; the 1200×630 social preview cards in `brand/` are maintained directly as canonical raster masters.

| Asset            | File                                                                                           | Purpose                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Standalone icon  | `brand/pipiu-icon.svg`                                                                         | 24×24 rounded-square sound mark (`rx="7"`, `#0F0F0F` with `#FFFFFF` equalizer bars and dot) |
| SVG wordmark     | `brand/pipiu-wordmark.svg`                                                                     | Minimalist monochrome Pipiu wordmark in outlined Geist Semibold (`248×108` viewBox)         |
| Primary logo     | `brand/pipiu-logo.svg`                                                                         | Horizontal lockup pairing the sound mark and Geist Semibold wordmark (`240×96` viewBox)     |
| Inverted logo    | `brand/pipiu-logo-inverted.svg`                                                                | Light-on-dark lockup (`#FFFFFF` mark & wordmark with `#0F0F0F` inner bars, `240×96`)        |
| Browser favicons | `brand/favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`                                  | Multi-size `.ico` (16/32/48) and PNG browser tab icons                                      |
| Apple touch icon | `brand/apple-icon.png`                                                                         | 180×180 iOS home screen icon (`#FFFFFF` canvas, 10% padding)                                |
| Manifest icons   | `brand/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`                                  | PWA & web manifest icons (including 20% safe-zone maskable variant)                         |
| Social cards     | `brand/og-image.png`, `twitter-image.png`, `og-sounds.png`, `og-playground.png`, `og-docs.png` | Canonical 1200×630 Open Graph and X/Twitter preview images                                  |

---

## 2. Logo Usage

- **Primary lockup (`pipiu-logo.svg`)**: Use on light backgrounds (`#FFFFFF` or `#FAFAFA`). Keep the horizontal spacing and alignment between the sound mark and wordmark intact.
- **Inverted lockup (`pipiu-logo-inverted.svg`)**: Use only when placing the Pipiu brand on dark ink surfaces (`#0F0F0F` or `#000000`).
- **Clear space**: Maintain at least `0.5×` the height of the sound mark as clear padding on all four sides of any logo lockup.
- **Minimum sizes**:
  - Primary lockup (`pipiu-logo.svg`): minimum `100px` wide in web UI; inline `<PipiuLogo />` pairs the `22×22` sound mark with `16px` Geist Semibold (`600`) `"Pipiu"`.
  - Standalone wordmark (`pipiu-wordmark.svg`): minimum `64px` wide.
- **Do not**:
  - Add gradients, drop shadows, outlines, neon glows, or non-monochrome colors.
  - Stretch, rotate, skew, or rearrange the bars and dot inside the sound mark.
  - Substitute alternate letterforms or decorative illustrations for the Pipiu lockup.

---

## 3. Icon Usage

- **Brand mark (`pipiu-icon.svg`)**: Reserved exclusively to identify Pipiu as a product (favicons, header and footer mark, social cards, and documentation references). It animates subtly when a preview sound plays on the website.
- **24 website sound icons (`apps/web/components/sound-icons/`)**: Bold, rounded, filled monochrome SVGs on a `32×32` grid using `fill="currentColor"`.
  - Used exclusively as internal website visual assets to demonstrate each sound on the Pipiu website (never distributed as a public icon library).
  - Keep surfaces steady (do not invert button backgrounds to black during playback).
  - Animate the icon geometry itself using GPU-composited `transform` and `opacity` keyframes.

---

## 4. Typography

Pipiu uses a calm, single-size UI typography scale so hierarchy relies on font weight, ink contrast, and spacing rather than oversized headings.

- **Primary UI font**: `Geist` (self-hosted variable WOFF2 in `packages/ui/src/fonts/`, SIL OFL 1.1)
  - Default size: `16px` (`1rem`)
  - Default weight: `500` (Medium)
  - Emphasis & headings (`h1` to `h4`, `strong`, `b`): `600` (Semibold) at `16px`
  - Line height: `1.5` (`24px`)
  - Letter spacing: `normal` (`0`)
- **Code & technical metadata font**: `Geist Mono` (self-hosted WOFF2 in `packages/ui/src/fonts/`, SIL OFL 1.1)
  - Size: `13px` (`0.8125rem`)
  - Weight: `400` (Regular)
  - Line height: `21px` (`1.615`)
  - Reserved exclusively for code snippets, CLI commands, API symbols, and tabular badges where appropriate.

---

## 5. Color System (Light Mode Only)

Pipiu operates exclusively in light mode (`color-scheme: only light`) using neutral monochrome tokens defined in `packages/ui/src/tokens/tokens.json`:

| Token   | Hex       | Role                                                                           |
| ------- | --------- | ------------------------------------------------------------------------------ |
| `n1100` | `#FFFFFF` | Page canvas, primary card surfaces, inverted text                              |
| `n1000` | `#F6F6F6` | Subtle surface fills, hover states, secondary pills                            |
| `n900`  | `#EAEAEA` | Standard `1px` hairline borders and dividers                                   |
| `n800`  | `#D9D9D9` | Muted track fills                                                              |
| `n700`  | `#C4C4C4` | Active border highlights                                                       |
| `n500`  | `#666666` | Muted text and default waveform strokes (5.74:1 contrast on `#FFFFFF`)         |
| `n400`  | `#525252` | Secondary prose text (7.73:1 contrast on `#FFFFFF`)                            |
| `n300`  | `#333333` | Strong borders and pressed primary fills                                       |
| `n100`  | `#0F0F0F` | Primary ink, primary buttons, active waveforms (19.16:1 contrast on `#FFFFFF`) |
| `n0`    | `#000000` | Focus rings (`2px` solid, `3px` offset)                                        |

---

## 6. Spacing & Layout

- **Spacing scale**: `0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96` px.
- **Core column width**: `640px` (`max-w-[640px]`) centered reading column for Home, Sound Library, Playground, Sponsor, and legal pages.
- **Documentation layout**: `960px` (`max-w-[960px]`) two-column layout (`240px` sticky sidebar + `640px` content column).
- **Border radii**: `4px` (`xs`), `6px` (`sm`), `10px` (`md`), `12px` (`lg`), `14px` (`xl`), `18px` (`2xl`), `24px` (`3xl`), `9999px` (`full` pills).
- **Borders**: Crisp `1px` hairline borders (`rgba(0, 0, 0, 0.06–0.08)`), minimal elevation shadows, generous whitespace (`mt-20 sm:mt-24` between home sections).

---

## 7. Animation Principles

- **Purposeful motion**: Motion mirrors physical tactile sound feedback with fast press (`100ms`), smooth settle (`180ms-200ms`), and subtle spring overshoot (`cubic-bezier(0.34, 1.56, 0.64, 1)`).
- **Compositor-only**: Animate only `transform` and `opacity` so frame timing stays smooth during audio playback.
- **Audio synchronization**: Each sound icon maps audio duration + visual settling tail to `--pi-dur` via `getSoundIconDuration()`.
- **Reduced motion**: Every transition and `@keyframes` rule yields immediately when `@media (prefers-reduced-motion: reduce)` is active.

---

## 8. Sound Identity

- **24 curated cues** across 6 categories: Interaction (`click`, `tap`, `hover`, `pop`), Feedback (`success`, `error`, `warning`, `complete`), Navigation (`open`, `close`, `back`, `swipe`), Controls (`toggle-on`, `toggle-off`, `select`, `deselect`), Delight (`sparkle`, `bubble`, `heart`, `achievement`), and Communication (`notification`, `send`, `receive`, `message`).
- **Native spatial audio**: Spatialization (`HRTF` with automatic `StereoPannerNode` and equal-power matrix fallback) is built into every sound by default.
- **Restraint & clarity**: Website UI sounds are subtle, gated by cooldowns, never interrupt Sound Library or Playground auditions, and always yield to the global Sound on/off toggle.
- **Accessibility parity**: Sound is strictly additive; every interaction provides visible state, status text, and keyboard access without requiring audio perception.
