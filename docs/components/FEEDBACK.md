# Feedback

[Specimens](review.html#feedback) · [Shared contract](README.md) · [Audio failure paths](AUDIO.md)

Use visible words and a matching 20px outline symbol with an 8px gap. Use info, success, warning or error ink on a base surface. No state relies on hearing, motion or hue. Keep confirmation polite and never move focus to a status. Reserve alerts for urgent blockers. Persist errors with the affected control and associate them by ID. Use instant status changes. Floating surfaces use elevated fill, an interactive edge and floating shadow.

| Component | Purpose, anatomy, states and input | Use | Avoid |
| --- | --- | --- | --- |
| Tooltip | Supplementary bodySmall explanation. Floating sm box, 8px vertical and 12px horizontal inset, 8px from trigger. Open on focus or hover, allow pointer travel, stay while hovered or focused, Escape dismisses until re-entry. Clamp inside viewport. No tab stop. Associate additional descriptions, skip redundant ones | “Download WAV” alongside a named control | Essential instructions available only on hover |
| Toast notification | Short label and check, lg floating surface, 12 × 16 padding. Idle → confirmed. Keep within content width and wrap. Proof places status in flow and leaves it until replaced. Use a polite status | “Code copied” | A timed error with the only recovery button |
| Dialog | Blocking review with h4 heading, explanation and wrapping actions. Up to 28rem wide with layout margins, xl corners and standard inset. Use named native modal dialog, focus Cancel first, contain Tab, Escape cancels, restore trigger. Scroll internally at short heights | Confirm removal of edits | Interrupting every copy |
| Dropdown menu | Native disclosure with button-like summary. Open list on elevated lg surface, 8px inset and full-width ghost actions. Stack in flow within parent width. Enter or Space toggles, Tab moves among actions, Escape or selection closes and restores trigger. Use standard buttons without application menu roles | Choose a card layout | A hover-only flyout or a custom waveform picker |
| Empty state | Standard panel with h4 message, bodyMedium suggestion and outline reset. Search stays focused. Clear both filters and return focus to search. Use full grid width | “No matching sounds” | A silent blank result grid |
| Loading state | Keep the trigger, label, busy text and aria-busy on the affected work. Guard repeated execution. On settlement clear busy and show the result. Preserve other actions | “Preparing Bubble WAV…” | Blocking the whole sheet for one job |
| Skeleton | Two static decorative border-fill lines, 16px high, xs radius, 60% and full width. Hide shapes from AT. Include visible loading text, then replace with content or error | Waiting for catalog metadata | Endless shimmer or fake controls |
| Error state | Inline error symbol and label, no stroke or padding. Grow the container to wrap. Preserve input, name the failed operation and offer a reachable retry or manual path | “Export failed. Try again.” beside Download | Clearing the edited sound or using the bird alone |
| Success state | Check and label on surface, inline or toast. Show only after confirmation. Optional still success pose, stable dimensions | “WAV ready” after rendering | Claiming a browser saved the file |

For reduced motion all shown endpoints are immediate. Dialog and disclosure controls inherit [action states](ACTIONS.md). Use the simulation settings to compare blocked audio, clipboard denial and a failed WAV job with their successful counterparts.
