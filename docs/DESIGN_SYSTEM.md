# Design system specification

Review the [foundations](foundations/review.html), [brand masters](BRANDING.md), [component sheet](components/review.html) and [page prototype](pages/review.html) together. Phase 9.5 is pending owner review.

## Foundations

| Reference | Implementation contract |
| --- | --- |
| [Colors](foundations/COLORS.md) | Monochrome roles, feedback and state pairings |
| [Typography](foundations/TYPOGRAPHY.md) | Google Sans Flex, IBM Plex Mono and compact display |
| [Spacing, radius, borders and elevation](foundations/SPACING.md) | Insets, nesting, focus and flat surfaces |
| [Layout](foundations/LAYOUT.md) | Mobile through wide desktop, track calculations |
| [Motion](foundations/MOTION.md) | Timing, spring, waveform and reduced motion |
| [Accessibility](foundations/ACCESSIBILITY.md) | Measured contrast and interaction acceptance checks |

### Iconography

Use Lucide outlines with round ends and joins. Size inline symbols at 16px, common actions at 18px and principal playback at 20px. Keep rendered strokes at 2px. Center by optical mass inside the square and align with the label's line box, leaving 8px between them. Preserve the 44px target independent of glyph size.

Reserve solid silhouettes for Play and a selected state with a visible label and programmatic state. Keep focus on the control. Hide decorative SVGs from assistive technology. Name standalone controls with action and object. Keep the bird, drawn note and three logo rays separate from the functional set.

### Token and Figma handoff

[JSON](foundations/tokens.json) is the numeric source. Lengths use px, time uses ms, colors use sRGB hex. Weight, scale, opacity, spring parameters and column counts are unitless. Space entries are named by value. Color strings reference neutral keys. Motion waveform references the effective cue duration. Use slash paths for Figma groups and kebab-case for future web names, e.g. color/interactiveBorder → --color-interactive-border.

The [Figma file](https://www.figma.com/design/ZoZOWhLNszahLpGH6pvqYC) contains an unverified generated draft. MCP quota blocked canvas access. The following is a transfer specification.

1. Create 00 — Cover, 01 — Branding, 02 — Foundations, 03 — Components, 04 — Patterns, 05 — Website, 06 — Playground, 07 — Assets and 99 — Archive in order. Reserve 03 for the component handoff. Leave later phases empty.
2. On Cover place the lockup and tagline. On Branding import the local SVG masters as editable layers. Show clear space, minimum sizes, white backgrounds and all three poses. Use these masters in place of the generated draft.
3. On Foundations use vertical Auto Layout with 48px padding and 64px section gaps. Name frames Colors, Typography, Spacing, Radius, Borders, Elevation, Layout, Iconography, Motion and Accessibility. Use horizontal specimen rows with 16px gaps and name layers by role.
4. Create a neutral Color collection and alias semantic colors in one light collection. Scope by text, fill and stroke use. Bind spacing to gaps and padding, radius to corners and border widths to strokes. Create text styles from type and grid styles from layout. Include still motion endpoints, durations and contrast minima.
5. On Components, use the [component inventory and transfer plan](components/README.md). Match existing variables and styles before adding any missing dependencies. Verify component sets before reporting a transfer.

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
| [Brand](components/BRAND.md) | Expression, white plumage and charcoal outlines |

## Production website

The [review guide](pages/README.md) covers layout and interaction. The offline proof simulates playback and file creation. The static routes use shared [styles](../packages/ui/src/styles/components.css), generated tokens, original art and local webfonts.

- Home leads with all 24 presets. Each icon and label shares a 44px minimum target. The selected tile reverses to white on near-black. The hint reports the duration and playback state. Pair the tagline with the white bird. The pitch and code cards share the same temporary settings and WAV output.
- Sounds opens in list view and offers a grid. Each card keeps playback, customization, copy and WAV actions separate.
- Playground puts the preview above settings and code beside them on desktop. Keep the listening level separate from the exported sound. Let narrower screens stack the editor in reading order.
- Docs pairs the reading column with a sticky topic list or disclosure. Use keyboard tabs and wrap long code lines on phones. Avoid extra panels around code.

See [architecture](ARCHITECTURE.md) for the shared engine, static waveform cache and verification.
