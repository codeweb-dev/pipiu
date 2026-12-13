# Inputs and controls

[Specimens](review.html#inputs) · [Search and sliders](review.html#audio) · [Shared contract](README.md)

## Field family

Use a visible `label` above the control, 8px gap, then optional `bodySmall` help or error text 4px below. Fields fill their track. A text box uses `bodyMedium`, 12px padding, md corners and an interactive stroke on surface, 50px tall including the stroke at default type. Use text for values, mutedText for hints. Hover or pointer down may strengthen the edge. Keyboard focus adds the shared ring. Disabled fields use disabled/onDisabled. Pair an invalid value with words, error ink, aria-invalid and an associated description. Keep input editable and retain focus. Wrap the group or stack at full width on phones.

| Component | Purpose, anatomy and behavior | Good example | Avoid |
| --- | --- | --- | --- |
| Text input | Single-line native text with label. Empty, populated, focused, invalid and disabled. Preserve selection when validating | “Sound name” with Bubble in the field specimen | A placeholder as the only label or a rename feature in the library |
| Search input | One field with 16px leading inset, 20px search glyph, inline label, query and a 44px clear button when populated. Focus the outer group for typing and the clear button independently. Match name, ID, description or tag ignoring case. Intersect with one category. Announce settled count politely. Clear query returns focus to search. Zero matches offers full reset | “water” plus Delight finds Bubble | Stealing focus on every result change |
| Select | Native labeled single choice with system arrow and popup. Closed, open, chosen and disabled. Let the OS handle arrows, Escape and touch. Use available width when narrow | Waveform with Preset, Sine, Triangle | Replacing the preset recipe on initial render |
| Slider | Label and tabular output above a 44px-high native range with 4px gap. Track 4px, thumb 20px with surface fill and 2px text edge. Use range.level and range.remaining. Drag tracks continuously, release commits. Arrows step, Home/End clamp. Announce value and unit. No spring or delayed tracking | Pitch 0.5–2× by 0.05 | A small thumb as the only touch area |
| Volume slider | Same range with explicit listening or recipe label. Preview 0–100% by 1, sound gain 0–1 by 0.01. Zero has a textual indication. Preserve the gain when toggling mute | Preview volume 40% beside Mute | Serializing monitor gain into the sound |

## Choices

Give groups a visible legend and a 12px gap. Each label is a target at least 44px in both dimensions. Keep a selected glyph or mark and programmatic state. Focus is independent of selection. Default, hover, pressed, focus-visible and disabled apply to operable choices. Keep shape changes immediate and use the shared short fill transition. No motion on reduced settings.

| Component | Structure, selection and keys | Use | Avoid |
| --- | --- | --- | --- |
| Toggle switch | 44 × 24 full-radius track with 1px interactive edge, 16px round knob and 2px inset. Surface/text when off, primaryAction/onPrimary when on. Label 8px away. Checkbox with switch role, checked state, Space | Dark mode, applied immediately | A switch that needs Save |
| Checkbox | 20px xs square, interactive edge, check on primary fill when checked. Space toggles independently. Same label spacing as switch | Show seed tags in the proof | Making exclusive options checkboxes |
| Radio button | 20px circle with 8px contrasting selected dot, same fills as checkbox. Native shared name. Tab enters the selected item, arrows change choice | Regular, Compact, List | Multiple active densities |
| Segmented control | md hover tray, 4px inset and gap, three 44px sm icon buttons. Active surface has an interactive inner edge. Group label plus named buttons with one aria-pressed. Tab through, Enter or Space selects. Keep focus, wrap the tray when needed | Grid, Compact, List | Three unlabeled view icons or using tabs without panels |
| Filter chip | Single-choice radio inside a wrapping outline button. Category and total count, md corners, 12 × 16 inset. Checked adds checkmark and strong 2px inner edge over hover. Ring on outer label. Category counts refer to the full catalog | Feedback (4), All categories (24) | Stacking mutually exclusive filters or using color alone |
| Tabs | Button labels, 12px vertical padding, 24px gaps reducing to 12px on phones. Muted inactive label, text and 2px underline for selected. Flat, square edge. Link tablist, tabs and panels by ID. Only the active tab is in Tab order. Left/Right wrap, Home/End jump, focus selects immediately. Wrap without clipping | [Integration examples](DEVELOPER.md) | Using tabs for page links |

The proof links the category chips to the compact select, the density radios to the layout buttons and both theme controls to the same mode. These are alternative specimens. Use one control per choice in a single production context.
