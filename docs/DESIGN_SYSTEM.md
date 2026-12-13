# Design system specification

Phase 1 proposes values for review in Phase 2. Verify them in a foundation sheet, then test components in isolation before composing pages.

## Foundations

| Semantic role | Light | Dark |
| --- | --- | --- |
| canvas | #FFFFFF | #000000 |
| surface | #FFFFFF | #161616 |
| subtle / hover | #F5F5F5 | #333333 |
| text / primary fill | #000000 | #FFFFFF |
| on-primary | #FFFFFF | #000000 |
| secondary text | #333333 | #E5E5E5 |
| divider | #E5E5E5 | #333333 |
| control edge | #666666 | #999999 |
| decorative detail | #999999 | #999999 |
| focus | #000000 | #FFFFFF |

Default to the system theme with an explicit override. Use only neutral shades. Mid gray on white is decorative. Use a strong edge where a boundary conveys interaction. Target WCAG 2.2 AA with 4.5:1 normal text, 3:1 large text and 3:1 essential graphics and control states. Pair status icons with words.

- **Type.** Review Nunito as the web face with a rounded system fallback and sans-serif. Use SF Pro Rounded only where locally available and permitted. Never ship Apple font files. Verify font license and notices before distribution. Use system monospace for code.
- **Scale** in size/line height at a 16px root, implemented in rem. Hero 56/60 bold, compact 36/40. Page 36/44 bold, section 24/32 medium, label 16/22 semibold, body 16/24 regular, metadata and code 14/20. Weights 400, 500, 600, 700. Test long names and font fallback.
- **Space** in px equivalents of 4, 8, 12, 16, 24, 32, 48, 64. Use 12 for control gaps, 16–24 for card padding and 48–64 between sections.
- **Geometry.** Radius 8 for code, 12 for inputs, 20 for cards and dialogs, full for pills and circular actions. One-pixel borders. Flat resting surfaces. Reserve a soft 0 4px 12px black at 8% for floating layers.
- **Grid.** Below 640px use four tracks, 16px margins and one card across. From 640 use eight tracks, 24px margins and two cards. From 1024 use twelve tracks, 32px margins and three cards. Center at 1152px max, with 16–24px gutters. Collapse sooner if text needs space.
- **Icons.** Lucide, 20px with rounded 2px strokes, 16px inline, 24px primary playback. Hide redundant icons from assistive technology.
- **Motion.** Press 100ms, state changes 160ms, one mascot reaction 280ms. Ease out, limit press scale to 0.98 and lift to 4px. Reduced motion uses instant still states. No idle loops or flashing.

## Component contracts

All controls need resting, hover, pressed, focus-visible and disabled treatments as applicable. Aim for 44px minimum touch areas. Use a 2px focus outline with 3px offset and contrasting gap. Prefer native semantics. Never hide essential actions behind hover.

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
| Mascot | Use [approved poses](BRANDING.md) with stable dimensions. Empty alt for redundant artwork. Describe meaningful content once. |

Specify every component before page work. Implement only components exercised by approved flows. Phase 3 review includes populated, muted, unavailable, empty, busy, success and failure states in both themes.
