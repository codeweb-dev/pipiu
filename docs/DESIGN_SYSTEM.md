# Design system specification

The owner approved the [local foundations](foundations/review.html), [logo masters](BRANDING.md) and [bird](foundations/MASCOT.md). The owner also approved Phase 3 on 2026-12-14. Open the [component sheet](components/review.html) from disk and use the [component specifications](components/README.md) to check both themes.

## Foundations

| Reference | Implementation contract |
| --- | --- |
| [Colors](foundations/COLORS.md) | Light and dark roles, feedback and state pairings |
| [Typography](foundations/TYPOGRAPHY.md) | Nunito, IBM Plex Mono and compact display |
| [Spacing, radius, borders and elevation](foundations/SPACING.md) | Insets, nesting, focus and two shadow levels |
| [Layout](foundations/LAYOUT.md) | Mobile through wide desktop, track calculations |
| [Motion](foundations/MOTION.md) | Timing, spring, waveform and reduced motion |
| [Accessibility](foundations/ACCESSIBILITY.md) | Measured contrast and interaction acceptance checks |

### Iconography

Use Lucide outlines with round ends and joins. Size inline symbols at 16px, common actions at 20px and principal playback at 24px. Keep rendered strokes at 2px. Center by optical mass inside the square and align with the label's line box, leaving 8px between them. Preserve the 44px target independent of glyph size.

Reserve solid silhouettes for Play and a selected state with a visible label and programmatic state. Keep focus on the control. Hide decorative SVGs from assistive technology. Name standalone controls with action and object. Keep the bird, drawn note and three logo rays separate from the functional set.

### Token and Figma handoff

[JSON](foundations/tokens.json) is the numeric source. Lengths use px, time uses ms, colors use sRGB hex. Weight, scale, opacity, spring parameters and column counts are unitless. Space entries are named by value. Theme strings reference neutral keys. Motion waveform references the effective cue duration. Use slash paths for Figma groups and kebab-case for future web names, e.g. theme/interactiveBorder → --theme-interactive-border.

The [Figma file](https://www.figma.com/design/ZoZOWhLNszahLpGH6pvqYC) contains an unverified generated draft. MCP quota blocked canvas access. The following is a transfer specification.

1. Create 00 — Cover, 01 — Branding, 02 — Foundations, 03 — Components, 04 — Patterns, 05 — Website, 06 — Playground, 07 — Assets and 99 — Archive in order. Reserve 03 for the component handoff. Leave later phases empty.
2. On Cover place the lockup and tagline. On Branding import the local SVG masters as editable layers. Show clear space, minimum sizes, both backgrounds and all three poses. Use these masters in place of the generated draft.
3. On Foundations use vertical Auto Layout with 48px padding and 64px section gaps. Name frames Colors, Typography, Spacing, Radius, Borders, Elevation, Layout, Iconography, Motion and Accessibility. Use horizontal specimen rows with 16px gaps and name layers by role. Pair light and dark specimens with text labels.
4. Create a neutral Color collection and alias semantic colors in Light and Dark modes, or two parallel collections if modes are limited. Scope by text, fill and stroke use. Bind spacing to gaps and padding, radius to corners and border widths to strokes. Create text styles from type, shadow styles from elevation and grid styles from layout. Include still motion endpoints, durations and contrast minima.
5. On Components, use the [component inventory and transfer plan](components/README.md). Match existing variables and styles before adding any missing dependencies. Verify component sets in both modes before reporting a transfer.

## Component contracts

The [shared component rules](components/README.md) and [aliases](components/component-tokens.json) extend the foundations. Use the individual contracts below for measurements, applicable states, accessible names, examples and misuse.

| Group | Review focus |
| --- | --- |
| [Actions](components/ACTIONS.md) | Button hierarchy, icon targets and independent busy states |
| [Inputs](components/INPUTS.md) | Search, filters, slider units and keyboard selection |
| [Audio](components/AUDIO.md) | Card variants, silent player, monitor, edits and failure recovery |
| [Navigation](components/NAVIGATION.md) | Route and disclosure behavior at compact widths |
| [Feedback](components/FEEDBACK.md) | Status, unavailable states, overlays and recovery |
| [Developer](components/DEVELOPER.md) | Copy, code, framework tabs and API table |
| [Brand](components/BRAND.md) | Expression, white plumage and dark edge separation |

The [Phase 4 prototype](pages/review.html) shares component styles, controls and generated data with the sheet. The [page guide](pages/README.md) records layout decisions and validation. The proof is a design artifact. Production Lucide icons, browser audio, verified calls and real downloads belong to later phases.
