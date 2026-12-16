# Pipiu components

Updated for Phase 9.5 review. Open [review.html](review.html) directly from the checkout. Keep the surrounding docs folders together. It needs no build, server, network or package install. Playback is silent. WAV jobs generate status messages only. Copy writes example text to your clipboard if permitted.

## Review path

1. Compare Bubble, Success and Notification in Grid, Compact and List. Show all 24, search for “water”, then choose Feedback and clear the empty result.
2. Play Bubble. Pause and resume, then play Success. Only one item should remain active. Mute, unmute and check that nothing restarts.
3. Customize Bubble. Adjust Pitch and expand Advanced. Change Preview volume and compare the code. Only sound edits belong in the snippet. Copy it, simulate a WAV download and reset.
4. In Simulation settings try target timing, blocked playback, denied clipboard and failed export separately. Retry after clearing each switch. Test Tab, Shift+Tab, arrows, Space, Enter and Escape.
5. Review the controls, feedback, code examples and expressions below the audio samples. Compare layouts at phone and desktop widths. The [page prototype](../pages/review.html) uses compact cards and reserves pause and resume for Playground.

The sheet shows three featured examples initially so the full inventory stays easy to reach. All 24 [preset briefs](../SOUND_GUIDELINES.md) are searchable. The view switcher, density radios, pose buttons and failure switches are review controls. Favorites remain future-only. The scope in the [PRD](../PRD.md) is unchanged.

## Inventory

| Contract | Entries | Specimen |
| --- | ---: | --- |
| [Actions](ACTIONS.md) | 9 including future Favorite | [Hierarchy and states](review.html#actions) |
| [Inputs and controls](INPUTS.md) | 11 | [Fields and choices](review.html#inputs) |
| [Audio](AUDIO.md) | 11 | [Sound cards](review.html#audio) and [player](review.html#player) |
| [Navigation](NAVIGATION.md) | 6 | [Navigation samples](review.html#navigation) |
| [Feedback](FEEDBACK.md) | 9 | [Status and recovery](review.html#feedback) |
| [Developer](DEVELOPER.md) | 6 | [Code and API](review.html#developer) |
| [Brand](BRAND.md) | 7 | [Poses and feedback](review.html#brand) |

## Shared contract

Each row in the group guides inherits the following rules unless it specifies a different treatment. Values are CSS px at the default root size. Use the [foundation definitions](../DESIGN_SYSTEM.md) for precise type, geometry and motion.

| Applies to | Construction and behavior |
| --- | --- |
| Layout | Mobile, tablet, desktop and wide use [foundation tracks](../foundations/LAYOUT.md). Four tracks per card give 1 / 2 / 3 / 3 columns. Use gray card fill, xl corners and 16px padding. Separate groups with space. No shadow. Gaps are 12 between controls, 24 between groups. Height follows content. Stack before clipping and keep source order. |
| Type | Use Google Sans Flex bodyMedium and text by default. Use h3 for group headings, h4 for item titles, label for field names, button for commands, secondaryText for explanations and mutedText for metadata. Code uses IBM Plex Mono. Allow names and instructions to wrap. |
| Static items | No padding, extra border, radius, motion or tab stop unless specified. A caption or glyph inherits the parent’s state. Reserve rounded silhouettes for meaningful shapes. |
| Interactive items | Native semantics and visible labels first. Targets at least 44 × 44 including associated labels. Default → fine-pointer hover → held press → release or cancel. Use a 1px interactiveBorder for essential edges. Press keeps width and switches to strongBorder over pressed. Use onSecondary on hover and pressed. |
| Focus and selection | Tab in reading order. Focus-visible adds a 2px focusRing at a 3px host-colored offset independent of hover or checked state. Never clip it. Mark selection with a check, outline, position or underline and programmatic state. Enter follows links. Enter or Space activates buttons. Escape dismisses overlays. |
| Disabled and busy | Unavailable commands use disabled/onDisabled, no pointer response and adjacent explanation. Use native disabled for unavailable controls. While work is pending retain focus and label, expose busy and guarded aria-disabled, then announce settlement. Allow retry after failure. |
| Feedback | Pair shape with text. Use a polite live region for settled updates and associate errors with the affected operation. Never require audio. Preserve input during failure. |
| Icons | 16px inline, 18px standard and 20px playback, with 2px rounded strokes. Decorative SVGs are hidden. Name icon buttons with action and object. The proof uses original inline line drawings. Production icon direction remains Lucide. |
| Motion | Use [foundation motion](../foundations/MOTION.md). Hover changes fill in 120ms. Press may scale inner content to 0.98 for 100ms, keeping targets fixed. Focus, mute and errors are immediate. Reduced motion cancels transitions and progress movement on load and on change. |

### Token binding and offline proof

[component-tokens.json](component-tokens.json) contains only aliases. Resolve dot paths against [tokens.json](../foundations/tokens.json). Resolve space by value, color through the neutral key, and other keys directly. Use foundation roles directly elsewhere. No new colors or type styles.

| Alias group | Why it exists |
| --- | --- |
| action | Use full rounding for buttons, fields and filter pills |
| card | Reuse fill, corners and symbol sizing across sound surfaces |
| player | Tie playback targets, regular and compact peak heights and moving head to the same rules on cards and in the editor |
| range | Share rail thickness, thumb and ink between monitor and editor while their values remain independent |

Local file URLs can block JSON requests. [sync.py](sync.py) generates [token CSS](tokens.css) and [catalog and pose data](data.js) for both proofs. Both also use the same [component styles](components.css) and [controls](components.js). Edit the sources, then run `python3 docs/components/sync.py` from the root. Run `python3 docs/components/sync.py --check` to verify references and freshness without writing. It uses the Python standard library. Do not edit generated data by hand.

The [approved SVGs](../BRANDING.md) supply all brand artwork. The sheet includes unmodified Google Fonts Latin WOFF2 resources for [Google Sans Flex](../foundations/TYPOGRAPHY.md) and [IBM Plex Mono](https://fonts.gstatic.com/s/ibmplexmono/v23/-F63fjptAgt5VM-kVkqdyU8n1i8q131nj-o.woff2) with their [Google Sans Flex notice](fonts/GoogleSansFlex-OFL.txt) and [IBM notice](fonts/IBMPlexMono-OFL.txt). No Apple fonts are included.

### Figma transfer plan

The Starter MCP limit blocked library discovery in the [existing file](https://www.figma.com/design/ZoZOWhLNszahLpGH6pvqYC). No Phase 3 canvas writes or verification occurred. Keep the local review authoritative until access returns.

On 03 — Components, reuse existing variables and styles after inspection. Use one vertical Auto Layout section per group, horizontal wrapping specimen rows and light surfaces. Bind fills, strokes, corners, gaps, text styles and padding. Use nested button and player instances. Name layers by function, for example Audio / Sound card → Identity, Transport, Metadata, Actions, Result. Use component sets for button emphasis and state, card layout, player state, field state and mascot pose. Expose label and description as text properties, optional content as booleans and icons by instance swap. Keep playback state on the nested player. Check overrides, target sizes, clipping and contrast before claiming parity.

## Verification

Use the [page review](../pages/README.md) and [contrast checks](../foundations/ACCESSIBILITY.md) alongside this sheet. Recheck focus, touch and assistive technology on physical devices before release.
