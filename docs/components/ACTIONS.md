# Actions

[Specimen](review.html#actions) · [Shared measurements and states](README.md) · [Player transitions](AUDIO.md)

## Button construction

Use a native button for an action, a link for a destination. Place an optional 18px glyph, an 8px gap and a sentence-case `button` label in a centered row. Standard size hugs content with 8px vertical and 16px horizontal padding, giving at least 44px at default type. Compact uses 8px on both axes, `label` type and the same 44px minimum. Use full pill corners for commands and round icon targets. Keep the same dimensions across states. Wrap labels before shrinking targets. On phones wrap the row in reading order or stretch a long action to the available width.

Apply the shared focus, disabled and motion rules. Highlight only the action under the pointer. Enter or Space fires once on activation. Cancel a held press on drag-out. Keep the accessible name when busy, expose busy text and guard repeat execution. Use a live status for the result.

| Component and purpose | Rest → hover → press | Use | Avoid |
| --- | --- | --- | --- |
| Primary button · next action | primaryAction → primaryHover → primaryPressed with onPrimary. No stroke | Download WAV in Playground | Filling every action on a card |
| Secondary button · supporting command | hover fill with onSecondary → pressed fill → pressed with strong ink edge | Reset sound | Making a disabled action look available |
| Outline button · distinct alternative | secondaryAction with interactive edge → hover → pressed with strong edge. Use onSecondary | Clear filters | Decorative border as the only edge |
| Ghost button · contextual command | Transparent with text → hover → pressed with strong edge | Customize on a card | Hiding the label until hover |
| Icon button · space-limited action | Center one 18px glyph in a 44px square with zero padding. Ghost or outline states | “Copy Bubble code” with a tooltip | “Copy” repeated across a grid with no object |

## Specialized actions

| Action | Structure, states and interaction | Example | Incorrect |
| --- | --- | --- | --- |
| Play and pause button | Circular primary icon button, 20px solid play or two pause bars. Ready → playing → paused → resumed or finished. Change the name with the action. Errors offer Retry. Mute explains suppression. Keep focus on the same element | “Play Bubble” becomes “Pause Bubble” | Making a whole article clickable or announcing progress per frame |
| Copy button | Ghost icon on cards, standard primary or secondary with label elsewhere. Copy defaults on cards and the current snippet in the editor. Pending → confirmed with check and words, or manual copy on denial. See [code interaction](DEVELOPER.md) | “Copy Success code” | Confirming before clipboard resolution |
| Download button | Ghost icon on cards, standard primary with label in the editor. Idle → busy → ready or failed. Keep width and name, announce preparation beside the action, suppress duplicate clicks, restore retry on failure | “Download Bubble WAV” | Reporting a saved file on render alone |
| Favorite button · future only | If separately approved, ghost icon with an outlined or filled heart, stable “Favorite Bubble” name, aria-pressed and visible saved status. Default and selected use normal pointer and focus states | A future saved collection with clear persistence rules | A working or disabled heart in the MVP |

The samples under Actions demonstrate button treatments. The audio and developer groups exercise the actual prototype interactions. No saved state, account or favorite action exists.
