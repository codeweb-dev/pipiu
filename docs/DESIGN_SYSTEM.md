# Design system specification

Phase 2 is ready for foundation review. Open the [local proof sheet](foundations/review.html) in a browser. Check the [logo masters](BRANDING.md) and [bird](foundations/MASCOT.md) against the approved board. The component contracts below remain planning notes for Phase 3.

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

1. Create 00 — Cover, 01 — Branding, 02 — Foundations, 03 — Components, 04 — Patterns, 05 — Website, 06 — Playground, 07 — Assets and 99 — Archive in order. Leave the last six empty.
2. On Cover place the lockup and tagline. On Branding import the local SVG masters as editable layers. Show clear space, minimum sizes, both backgrounds and all three poses. Use these masters in place of the generated draft.
3. On Foundations use vertical Auto Layout with 48px padding and 64px section gaps. Name frames Colors, Typography, Spacing, Radius, Borders, Elevation, Layout, Iconography, Motion and Accessibility. Use horizontal specimen rows with 16px gaps and name layers by role. Pair light and dark specimens with text labels.
4. Create a neutral Color collection and alias semantic colors in Light and Dark modes, or two parallel collections if modes are limited. Scope by text, fill and stroke use. Bind spacing to gaps and padding, radius to corners and border widths to strokes. Create text styles from type, shadow styles from elevation and grid styles from layout. Include still motion endpoints, durations and contrast minima.

## Component contracts

All controls need resting, hover, pressed, focus-visible and disabled treatments as applicable. Provide 44px minimum touch areas. Use a 2px focus outline with 3px offset and contrasting gap. Prefer native semantics. Never hide essential actions behind hover.

| Component | Anatomy and behavior |
| --- | --- |
| Button / icon button | Filled primary, bordered secondary or quiet tertiary. Give icon-only actions a contextual accessible name such as “Download Bubble WAV”. Retain label during busy states. |
| Sound card | Article with heading, description, category badge, tags, ms and player. Separate sibling controls for customize, copy and download. Never nest buttons. |
| Player / waveform | Replay button, active indicator and static peak bars derived from the cue. Decorative bars are hidden from screen readers. Supply duration and text status. No implied seeking. |
| Slider | Labeled range with current value and unit, step keys and clear endpoints. Separate “Preview volume” from “Sound volume”. |
| Toggle | Visible label, on/off text or shape, programmatic state and Space activation. Mute remains reachable on narrow screens. |
| Search / filter | Visible search label, clear action, single-choice category group with All and counts. Announce settled result count politely and preserve input focus. |
| Tabs / dropdown | Tabs for alternate code views with arrow keys, Home/End and linked panels. Prefer native select for waveform. Use a disclosure for Advanced. |
| Badge / tooltip | Text badge is descriptive. Supplement icon actions on hover and focus. Escape dismisses tooltips. Keep accessible names independent of tooltip visibility. |
| Dialog | Use only for a blocking task. Label, move focus inside, contain Tab, support Escape and restore focus to the trigger. |
| Toast | Announce successful copy via polite status. Keep failures inline with recovery. Never move focus for a toast. |
| Navigation | Wordmark home link, current route indication, skip link, GitHub and shared theme/audio controls. Compact menu exposes expanded state and returns focus on Escape. |
| Code block | Selectable preformatted code, language label, local overflow, copy and fallback instructions. |
| Empty / loading | Explain missing matches and offer clear filters. During rendering show busy text and prevent duplicate exports. Preserve the last settings on error. |
| Mascot | Use [review poses](foundations/MASCOT.md) with stable dimensions. Empty alt for redundant artwork. Describe meaningful content once. |

Specify every component before page work. Implement only components exercised by approved flows. Phase 3 review includes populated, muted, unavailable, empty, busy, success and failure states in both themes.
