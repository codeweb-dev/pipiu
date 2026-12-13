# Typography

Use Nunito for its open counters and rounded terminals. SF Pro Rounded is the design reference only. Never bundle Apple fonts. Use [Nunito](https://github.com/google/fonts/blob/main/ofl/nunito/OFL.txt) and [IBM Plex Mono](https://github.com/google/fonts/blob/main/ofl/ibmplexmono/OFL.txt) under SIL OFL 1.1. Preserve the copyright and license files with each family when distributing. The Phase 2 sheet uses system fallbacks. The [component sheet](../components/review.html) includes Latin webfonts with the [Nunito](../components/fonts/Nunito-OFL.txt) and [IBM Plex Mono](../components/fonts/IBMPlexMono-OFL.txt) notices.

| Token | Family | Size px | Weight | Line px | Tracking px |
| --- | --- | ---: | ---: | ---: | ---: |
| display | Nunito | 56 | 900 | 60 | -1.2 |
| displayCompact | Nunito | 36 | 900 | 40 | -0.6 |
| h1 | Nunito | 36 | 800 | 44 | -0.6 |
| h2 | Nunito | 28 | 800 | 36 | -0.4 |
| h3 | Nunito | 24 | 800 | 32 | -0.2 |
| h4 | Nunito | 20 | 700 | 28 | 0 |
| bodyLarge | Nunito | 18 | 400 | 28 | 0 |
| bodyMedium | Nunito | 16 | 400 | 24 | 0 |
| bodySmall | Nunito | 14 | 400 | 20 | 0 |
| button | Nunito | 16 | 800 | 24 | 0 |
| label | Nunito | 16 | 700 | 22 | 0 |
| caption | Nunito | 12 | 600 | 16 | 0.2 |
| code | IBM Plex Mono | 14 | 400 | 20 | 0 |

Use displayCompact below 640px and display elsewhere for the tagline. Use h1–h4 for visible hierarchy while keeping document headings in logical order. BodyMedium is the reading default. Use bodyLarge for introductions, bodySmall for supporting copy and caption for short metadata. Keep buttons in sentence case and show units in labels.

For web, divide size and tracking by 16 for rem and line height by size for unitless leading. Respect the user's root size. Fall back to ui-rounded, system-ui, sans-serif or ui-monospace, monospace for code. Keep code selectable with indentation intact. Wrap long names and allow local code scrolling. Check “Notification”, “Toggle Off”, 0/O, 1/l and punctuation in both font stacks at 200% zoom. The [proof](review.html) uses local fonts and can show fallbacks.
