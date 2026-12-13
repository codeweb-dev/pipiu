# Accessibility acceptance

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Require 4.5:1 for normal text, 3:1 for large text (18pt regular or 14pt bold) and 3:1 for essential graphics, control boundaries and focus. These specifications use the normal threshold for all text.

## Contrast evidence

Minimum ratios across the specified solid pairs in [tokens.json](tokens.json), displayed to two decimals. Base means background, surface and elevated. Test all combinations within each row, in each theme. For these grays set c to the channel divided by 255. Luminance is c/12.92 through 0.04045, otherwise ((c + 0.055)/1.055)^2.4. Divide lighter luminance plus 0.05 by darker luminance plus 0.05. Compare before rounding.

| Foreground over fill | Light | Dark | Required |
| --- | ---: | ---: | ---: |
| All three text roles and all four feedback roles over base | 5.74 | 8.09 | 4.5 |
| interactiveBorder over base, secondaryAction and hover | 5.27 | 4.43 | 3 |
| strongBorder over pressed | 10.03 | 5.92 | 3 |
| focusRing over base | 21.00 | 15.52 | 3 |
| onPrimary over primaryAction, primaryHover and primaryPressed | 12.63 | 16.67 | 4.5 |
| onSecondary over secondaryAction, hover and pressed | 16.67 | 7.46 | 4.5 |
| onDisabled over disabled | 5.92 | 6.58 | 4.5 |
| Both waveform roles over base | 5.74 | 8.09 | 3 |

All listed pairs pass. Dark interactiveBorder over pressed fails at 2.62:1. Use strongBorder instead. Exclude decorative rules, plumage, shadows and logo details from functional cues. Do not infer contrast between two states from their contrast against the host.

## Interaction checks for later phases

- Tab from skip link through actions in reading order. Reverse with Shift+Tab. Enter follows links. Enter or Space activates buttons. Use arrows for ranges and tabs, Home/End for endpoints and Escape for dismissible overlays. Restore focus after dismissal and avoid keyboard traps.
- Give each control a 44 × 44 CSS px minimum target with no overlap. Preserve the 2px outline and 3px gap on the host surface. Check clipping, sticky overlays and forced colors. Keep labels and actions available at 320 CSS px and 200% zoom.
- Use visible labels and programmatic names that include the label, such as “Play Bubble”. Expose range values with units, mute with pressed state and busy actions with text. Hide repeated icons and peaks. Use a polite status for settled results and copy confirmation. Associate errors and retry instructions with the failed action. Avoid announcing animation frames.
- Require deliberate activation. Keep Mute and Preview volume reachable by keyboard and touch. Mute fades active audio and prevents new previews. Unmuting stays silent. Sound volume changes the recipe. Preview volume never changes exports or snippets.
- Show cue description, duration and playing, muted, blocked or failed status in text. Clear playing on interruption or completion. Keep settings, search and copying usable without sound. Repeat checks with [reduced motion](MOTION.md), audio blocked and both themes.

Only token contrast is established here. Validate actual keyboard paths, assistive technology, zoom, device audio and rendered control states once those surfaces exist.
