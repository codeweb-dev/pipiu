# Space and shape

Use a 4px grid. Name space by value, e.g. `space/12`. The [scale](tokens.json) in px is 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. Reserve 2 for optical corrections and 0 for joined edges.

| Relationship | Space in px |
| --- | --- |
| Icon to label / label to value | 8 / 4 |
| Related controls / content groups | 12 / 24 |
| Button inset | 8 vertical, 16 horizontal. Preserve the 44px target. |
| Surface padding | 16 on all screens |
| Title to content | 16 compact, 24 spacious |
| Section separation | 32 between sections, 48 before footer |
| Page edges | [Grid margins](LAYOUT.md). Use 32 or 40 above a section title inside a large group. |

## Radius

| Key | px | Application |
| --- | ---: | --- |
| xs | 4 | Small inset |
| sm | 6 | Code |
| md | 8 | Inset |
| lg | 10 | Small panel |
| xl | 16 | Card, code block or dialog |
| 2xl | 24 | Large group |
| 3xl | 32 | Feature illustration surround |
| full | 9999 | Button, category choice, search or select |

Keep nested corners concentric where possible. Choose the nearest smaller radius after subtracting the inset. Reserve full rounding for objects whose silhouette communicates their function.

## Borders and elevation

Use a 1px standard border with border ink, 2px strong with strongBorder, 1px interactive with interactiveBorder. On press keep the interactive width and change its ink to strongBorder. Keep geometry stable. Keyboard focus adds a 2px focusRing outline at a 3px offset with the host surface in the gap.

Use flat surfaces. Separate groups with space or a light rule. Reserve inset lines for selection and focus.
