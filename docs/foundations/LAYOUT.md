# Responsive layout

Choose the highest matching inclusive minimum in CSS px. Margins are minima per side. Center the content once it reaches its cap.

| Grid | Min | Columns | Gutter | Margin | Max content |
| --- | ---: | ---: | ---: | ---: | ---: |
| mobile | 0 | 4 | 16 | 16 | 608 |
| tablet | 640 | 8 | 16 | 24 | 976 |
| desktop | 1024 | 12 | 16 | 32 | 976 |
| wide | 1440 | 12 | 16 | 48 | 976 |

Content width = min(max content, viewport − 2 × margin). Track width = (content width − total gutters) / columns. Retain fractional widths. Use equal tracks with a zero minimum.

| Viewport | Content | Actual side margin | Track |
| ---: | ---: | ---: | ---: |
| 320 | 288 | 16 | 60 |
| 768 | 720 | 24 | 76 |
| 1280 | 976 | 152 | 66.67 |
| 1600 | 976 | 312 | 66.67 |

The reading width is the smaller of the available frame and 648px. Use it for the Home header, sampler, introduction and footer, and for the text beside the Docs sidebar. Home examples may extend to 54rem within the outer frame. Six sampler columns become four below 35rem of available space, three below 22rem, two below 17rem and one below 11rem. Align titles and content to the same first track. Keep reading text near 65 characters per line. A four-track group yields one, two, three and three groups across respectively. Keep the wide cap to avoid long scan paths. Collapse earlier for enlarged text. Wrap actions in source order and give code its own scroll region. Avoid page-level horizontal scrolling. Check the [proofs](review.html) at 320px and wide sizes.
