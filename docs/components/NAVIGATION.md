# Navigation

[Specimens](review.html#navigation) · [Shared measurements](README.md)

Use labeled navigation landmarks and real links. Give links button type, text ink and at least 44px in both dimensions. Flat links have no fill, stroke or radius beyond the focus outline. Underline hover and current location with a 4px offset. Expose current page or location programmatically. Use instant focus and no sound. Tab and Shift+Tab follow the reading order. Enter follows a link. Keep link names descriptive when they wrap.

| Component | Purpose, anatomy and states | Use | Avoid |
| --- | --- | --- | --- |
| Header | Skip link first, linked [wordmark](BRAND.md), route links, mute and preview volume. Full available width, 8px vertical inset and gaps, background fill, optional standard bottom rule. Height follows tallest child. Allow controls to wrap before collapsing links | Mute within reach on mobile | A sticky bar obscuring focused content |
| Desktop navigation | Horizontal row with 12px minimum gap. Home via mark, then Sounds, Playground, Docs and a verified repository link when available. Current, hover and focus remain distinct | Underline Sounds on its route | Two links marked current |
| Mobile navigation | At 55rem or narrower, use an inline Menu disclosure and vertical link stack, 12px gaps, standard inset. Native summary toggles with Space or Enter. Reflect open state, keep focus on trigger when opening and close on Escape with focus restored. No focus trap | Expand to reach Docs | Hiding mute inside a second menu |
| Documentation sidebar | Named navigation with h4 group title and stacked links. Keep topics in view beside a reading column capped at 648px. Collapse to a disclosure above content when space is limited | Installation → Quick start → API reference | Truncating a long API name |
| Breadcrumbs | Flat ordered trail, 12px gaps, decorative slash, linked ancestors and plain current text with aria-current. Wrap complete items | Docs / Installation | A current item that reloads itself |
| Footer | Group the return link, product routes and resources in three small columns with a 24px gap. Stack on narrow widths | Docs and Back to top | A disabled repository link |

The sheet demonstrates desktop and mobile treatments independently. Example destinations resolve to specimens. It does not define final routes or page compositions.
