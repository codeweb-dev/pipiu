# Pipiu · Website redesign review

Phase 9.5 awaits owner approval. Use the [production captures](#production-review) to review the design. For simulated interactions, open [review.html](review.html) from disk with the surrounding docs folders intact. No server, installation or account is required. The header keeps mute and preview volume in reach. Use Menu on a phone. The Pipiu mark returns home.

The offline proof is silent and uses category drawings and illustrative waveforms. The website uses a distinct icon and measured waveform for each sound. The proof retains simplified editor controls for testing failures. WAV actions show preparation, success or failure without writing files. Copy uses your clipboard when available. Package names, code and settings are proposals. The Figma Starter quota blocked design-system discovery on 2026-12-14. No canvas changes were made.

## Try the four pages

| Page | Review path | Expected result |
| --- | --- | --- |
| [Landing page](review.html#home) | Tap Bubble twice, then Send. Try Lower, then use Playground. | Each tap restarts immediately. The white bird listens while the preview runs. The selected pad, duration, code and Playground link agree. Lower changes the example and WAV, leaving Playground edits intact. |
| [Sound library](review.html#sounds) | Search for “water”, select Feedback, then clear filters. Try two Play buttons in quick succession. Choose Customize on Bubble. | Search and category intersect. Clearing restores 24 compact rows. Only the last preview plays. Returning from Playground restores the library position and focus. |
| [Playground](review.html#playground/bubble) | Play, pause, resume and replay. Set Pitch to 0.8×, adjust Duration, open Advanced and try Triangle. Mute previews, copy the code and try Download WAV. Reset. | The three-second simulation makes pause easy to inspect. Use target timing to see the actual design duration. Monitor changes never enter the code or export. Reset restores the preset and keeps monitor settings. |
| [Documentation](review.html#docs) | Follow Quick start. Switch JavaScript, TypeScript and React with arrow keys, Home and End. Check the installation command. | Only the selected example is copied. The workspace command stays the same across tabs. Long lines scroll inside the code block. |

Open **Prototype settings** in the footer to try blocked playback, clipboard denial or export failure. Clear the switch and retry the same action. Check that edits survive, the exact snippet remains selectable and an older export cannot replace a newer edit. Try Tab, Shift+Tab, Enter, Space and Escape. Reload to reset the review session.

## Design decisions

The [Jiggicons sampler](https://jiggicons.com/) and [library](https://jiggicons.com/library) informed the short introduction, open spacing, repeated preview targets and counted filters. Pipiu uses its own composition, [original art](../BRANDING.md), [type and spacing](../DESIGN_SYSTEM.md) and [approved controls](../components/README.md).

- All 24 tactile sound pads sit above the introduction. The [648px reading column](../foundations/LAYOUT.md) opens out for the balanced pitch workbench (with live waveform preview and WAV download) and framed JavaScript example. Choose a tile to reset the comparison to its original pitch, or tap the white bird to audition the active cue.
- Sounds opens in hairline-divided list view with a live `/ 24` counter and reactive mascot companion. The grid option fits three, two or one hairline-bordered cards. Categories switch to a native select when the full chip row needs more room. Both controls use the same filter state.
- Playground places the preview deck (with reactive mascot and recessed waveform well) above fader settings. The framed multi-language code viewer and WAV download sit sticky alongside on desktop and follow on phones. The editor has a separate Replay button. The sampler and library use one action to play or restart at the brief’s target duration.
- Documentation keeps the left-ruled contents beside the text on wide screens and above it in a disclosure on smaller ones. Navigation cancels active previews. A unified header audio cluster keeps mute and preview volume accessible throughout.

For later Figma transfer, use the [existing handoff](../DESIGN_SYSTEM.md). Place the sampler and filter patterns on 04, Home, Sounds and Docs on 05 and the editor on 06. Include empty, playing, paused, edited and failed states. Keep the local proof authoritative until verified.

## Production review

Use the [static site checks](../../README.md#run-locally) for real audio, WAV and keyboard behavior. The [roadmap](../ROADMAP.md) records results and limits. These full-page captures come from the static export in Chromium with a dark system preference. The mobile viewport emulates touch at 390 × 844 CSS pixels.

| Route | Desktop · 1440px | Mobile · 390px |
| --- | --- | --- |
| Home | [Desktop](screenshots/desktop-home.png) | [Mobile](screenshots/mobile-home.png) |
| Sounds | [Desktop](screenshots/desktop-sounds.png) | [Mobile](screenshots/mobile-sounds.png) |
| Playground | [Desktop](screenshots/desktop-playground.png) | [Mobile](screenshots/mobile-playground.png) |
| Docs | [Desktop](screenshots/desktop-docs.png) | [Mobile](screenshots/mobile-docs.png) |
