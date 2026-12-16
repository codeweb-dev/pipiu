# Typography

Use [Geist](https://fonts.google.com/specimen/Geist) for all interface text. Self-host the unmodified [Latin variable WOFF2](https://fonts.gstatic.com/s/geist/v5/gyByhwUxId8gMEwcGFWNOITd.woff2) from Google Fonts. Use medium (500) by default and semibold (600) only where necessary for emphasis. Keep the original vector wordmark. Only code uses IBM Plex Mono. Ship both [font notices](../LICENSING.md#fonts).

| Role | Size px | Weight | Line px | Tracking px |
| --- | ---: | ---: | ---: | ---: |
| display | 16 | 600 | 24 | 0 |
| displayCompact | 16 | 600 | 24 | 0 |
| h1 | 16 | 600 | 24 | 0 |
| h2 | 16 | 600 | 24 | 0 |
| h3 | 16 | 600 | 24 | 0 |
| h4 | 16 | 600 | 24 | 0 |
| bodyLarge | 16 | 500 | 24 | 0 |
| bodyMedium | 16 | 500 | 24 | 0 |
| bodySmall | 16 | 500 | 24 | 0 |
| button | 16 | 500 | 24 | 0 |
| label | 16 | 500 | 24 | 0 |
| caption | 16 | 500 | 24 | 0 |
| code | 13 | 400 | 21 | 0 |

Keep Geist at 16px, 24px (1.5) line height, medium (500) default weight, and normal letter spacing across UI surfaces, establishing hierarchy through weight (500 vs 600), ink contrast, and spacing while reserving IBM Plex Mono for code. Convert sizes to rem against 16px, use unitless leading, and emit `normal` tracking when letterSpacing is 0. Keep the tagline at paragraph scale. Let it break after “sounds.” when space is tight. Keep code selectable and scroll long lines inside the snippet. Check the [specimens](review.html) at twice the default text size.
