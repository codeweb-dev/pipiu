# Space and shape

Use a 4px grid. Name space by value, e.g. `space/12`. The [scale](tokens.json) in px is 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. Reserve 2 for optical corrections and 0 for joined edges.

| Relationship | Space in px |
| --- | --- |
| Icon to label / label to value | 8 / 4 |
| Related controls / content groups | 12 / 24 |
| Button inset | 12 vertical, 16 horizontal. Preserve the 44px target. |
| Surface padding | 16 mobile, 20 tablet, 24 desktop and wide |
| Title to content | 16 compact, 24 spacious |
| Section separation | 48 mobile, 64 tablet, 80 desktop, 96 wide |
| Page edges | [Grid margins](LAYOUT.md). Use 32 or 40 above a section title inside a large group. |

## Radius

| Key | px | Application |
| --- | ---: | --- |
| xs | 4 | Small inset |
| sm | 8 | Code |
| md | 12 | Field or button |
| lg | 16 | Small panel |
| xl | 20 | Card or dialog |
| 2xl | 24 | Large group |
| 3xl | 32 | Feature illustration surround |
| full | 9999 | Circular action or capsule tag |

Keep nested corners concentric where possible. Choose the nearest smaller radius after subtracting the inset. Reserve full rounding for objects whose silhouette communicates their function.

## Borders and elevation

Use a 1px standard border with border ink, 2px strong with strongBorder, 1px interactive with interactiveBorder. On press keep the interactive width and change its ink to strongBorder. Keep geometry stable. Keyboard focus adds a 2px focusRing outline at a 3px offset with the host surface in the gap.

Resting surfaces are flat. For subtle elevation use black at 6%, x 0, y 2, blur 6, spread 0. For floating layers use black at 8%, x 0, y 4, blur 12, spread 0. All lengths are px. Use elevated fill and a visible edge in dark mode. Remove shadow on press. Do not rely on shadow to define a boundary.
