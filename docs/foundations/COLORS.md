# Monochrome palette

Use a white page and near-black text regardless of system appearance. Resolve semantic color keys in [tokens.json](tokens.json) directly against the neutral scale. Use gray fills for secondary actions, code and idle pads. The selected pad reverses to white on near-black and exposes its pressed state. Gray dividers are decorative. The icons, labels, focus ring and values identify controls.

| Role | Neutral | sRGB |
| --- | --- | --- |
| background | n1100 | #FFFFFF |
| surface | n1100 | #FFFFFF |
| elevated | n1100 | #FFFFFF |
| text | n100 | #161616 |
| secondaryText | n400 | #555555 |
| mutedText | n500 | #666666 |
| border | n900 | #E5E5E5 |
| strongBorder | n300 | #333333 |
| interactiveBorder | n500 | #666666 |
| primaryAction | n100 | #161616 |
| onPrimary | n1100 | #FFFFFF |
| primaryHover | n200 | #242424 |
| primaryPressed | n300 | #333333 |
| secondaryAction | n1100 | #FFFFFF |
| onSecondary | n100 | #161616 |
| hover | n1000 | #F5F5F5 |
| pressed | n900 | #E5E5E5 |
| disabled | n900 | #E5E5E5 |
| onDisabled | n400 | #555555 |
| focusRing | n0 | #000000 |
| info | n300 | #333333 |
| success | n300 | #333333 |
| warning | n300 | #333333 |
| error | n300 | #333333 |
| rail | n550 | #888888 |
| waveform | n500 | #666666 |
| waveformActive | n100 | #161616 |
| mascotBody | n1100 | #FFFFFF |
| mascotCheek | n900 | #E5E5E5 |
| mascotDetail | n600 | #999999 |
| mascotOutline | n300 | #333333 |
| mascotEdge | n300 | #333333 |

Keep the bird white with its original details. Show playback, errors and recovery in text. Preserve forced colors and the native high-contrast range. See [contrast checks](ACCESSIBILITY.md).
