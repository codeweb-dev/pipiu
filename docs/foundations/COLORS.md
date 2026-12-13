# Monochrome color

Use light first. Honor an explicit theme choice, then system preference, then light. Resolve each [token](tokens.json) through `neutral[theme[mode][role]]`. Use solid fills. Opacity is reserved for shadows.

| Neutral | Hex | Use |
| --- | --- | --- |
| n0 | #000000 | Black |
| n100 | #161616 | Dark surface |
| n200 | #242424 | Dark raised surface |
| n300 | #333333 | Charcoal |
| n400 | #555555 | Dark press |
| n500 | #666666 | Light muted ink |
| n600 | #999999 | Mid Gray |
| n700 | #BBBBBB | Dark muted ink |
| n800 | #CCCCCC | Reserved intermediate |
| n900 | #E5E5E5 | Soft Gray |
| n1000 | #F5F5F5 | Light hover |
| n1100 | #FFFFFF | White |

| Role | Light | Dark |
| --- | --- | --- |
| background | n1100 | n0 |
| surface | n1100 | n100 |
| elevated | n1100 | n200 |
| text | n0 | n1100 |
| secondaryText | n300 | n900 |
| mutedText | n500 | n700 |
| border | n900 | n300 |
| strongBorder | n300 | n900 |
| interactiveBorder | n500 | n600 |
| primaryAction | n0 | n1100 |
| onPrimary | n1100 | n0 |
| primaryHover | n200 | n1000 |
| primaryPressed | n300 | n900 |
| secondaryAction | n1100 | n100 |
| onSecondary | n0 | n1100 |
| hover | n1000 | n300 |
| pressed | n900 | n400 |
| disabled | n900 | n300 |
| onDisabled | n400 | n700 |
| focusRing | n0 | n1100 |
| info | n300 | n900 |
| success | n300 | n900 |
| warning | n300 | n900 |
| error | n300 | n900 |
| waveform | n500 | n700 |
| waveformActive | n0 | n1100 |
| mascotBody | n1100 | n1100 |
| mascotCheek | n900 | n900 |
| mascotDetail | n600 | n600 |
| mascotOutline | n300 | n300 |
| mascotEdge | n300 | n1100 |

## Pairing rules

- Use text, secondaryText and mutedText on background, surface or elevated. Use mutedText for supporting details. Keep required instructions in secondaryText or text.
- Pair onPrimary with primaryAction → primaryHover → primaryPressed. Pair onSecondary with secondaryAction → hover → pressed. Switch interactiveBorder to strongBorder on press. Use disabled with onDisabled and explicit unavailable semantics. Keep focusRing outside the control over the host surface.
- Use CircleCheck with “Code copied”, CircleX with “Export failed. Try again.”, TriangleAlert with “Preview muted” and Info with “Preview volume only”. Feedback ink sits on a base surface. A distinct shape and visible words carry each meaning.
- Keep waveform peaks stationary. Use waveformActive with a playhead and visible status. Color change alone cannot identify playback.
- The decorative border can separate groups. Use interactiveBorder for essential edges. Use [mascot roles](MASCOT.md) only in illustration. Mid Gray on white is 2.85:1 and cannot carry essential information.

See [measured contrast and exclusions](ACCESSIBILITY.md).
