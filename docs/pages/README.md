# Pipiu · Phase 4 review

**Ready for owner review.** Open [review.html](review.html) from disk with the surrounding docs folders intact. No server, installation or account is required. The header switches theme, mute and preview volume. Use Menu on a phone. The Pipiu mark returns home.

This is a silent design prototype. Waveforms are illustrative. WAV actions show preparation, success or failure without writing files. Copy uses your clipboard when available. Package names, code and settings are proposals. The Figma Starter quota blocked design-system discovery on 2026-12-14. No canvas changes were made.

## Try the four pages

| Page | Review path | Expected result |
| --- | --- | --- |
| [Landing page](review.html#home) | Tap Bubble twice, then Send. Check the example below the sampler and choose Customize Send. | Each tap restarts immediately. The white bird listens while the preview runs. The selected pad, duration, code and Playground link agree. |
| [Sound library](review.html#sounds) | Search for “water”, select Feedback, then clear filters. Try two Play buttons in quick succession. Choose Customize on Bubble. | Search and category intersect. Clearing restores 24 compact cards. Only the last preview plays. Returning from Playground restores the library position and focus. |
| [Playground](review.html#playground/bubble) | Play, pause, resume and replay. Set Pitch to 0.8×, adjust Duration, open Advanced and try Triangle. Mute previews, copy the code and try Download WAV. Reset. | The three-second simulation makes pause easy to inspect. Use target timing to see the actual design duration. Monitor changes never enter the code or export. Reset restores the preset and keeps monitor settings. |
| [Documentation](review.html#docs) | Follow Quick start. Switch JavaScript, TypeScript and React with arrow keys, Home and End. Check the installation command. | Only the selected example is copied. React adds the proposed adapter. Long lines scroll inside the code block. |

Open **Prototype settings** in the footer to try blocked playback, clipboard denial or export failure. Clear the switch and retry the same action. Check that edits survive, the exact snippet remains selectable and an older export cannot replace a newer edit. Try Tab, Shift+Tab, Enter, Space and Escape. Reload to reset the review session.

## Design decisions

The [Jiggicons sampler](https://jiggicons.com/) and [library](https://jiggicons.com/library) informed the short introduction, open spacing, repeated preview targets and counted filters. Pipiu uses its own composition, [original art](../BRANDING.md), [type and spacing](../DESIGN_SYSTEM.md) and [approved controls](../components/README.md).

- Six pads cover the six categories. They form one desktop row, three columns on tablet and two on phones. The selected sound drives the example. The compact display uses the h2 size at the narrowest phone widths to keep both phrases intact beside the bird.
- Library cards use the compact variant in three, two or one column. Categories switch to a native select when the full chip row needs more room. Both controls use the same filter state.
- Playground places settings beside the preview and code, stacking in reading order when space runs out. The editor has a separate Replay button. The sampler and library use one action to play or restart at the brief’s target duration.
- Documentation keeps the contents beside the text on wide screens and above it in a disclosure on smaller ones. Navigation cancels active previews. Theme and monitor controls stay available throughout.

For later Figma transfer, use the [existing handoff](../DESIGN_SYSTEM.md). Place the sampler and filter patterns on 04, Home, Sounds and Docs on 05 and the editor on 06. Pair light and dark frames and include empty, playing, paused, edited and failed states. Keep the local proof authoritative until verified.

## Validation record

Tested the local file with the installed Playwright runtime and headless Chromium 140.0.7339.16. The results cover the design portions of [P1–P6 and P9](../PRD.md).

| Check | Evidence |
| --- | --- |
| Layout | 160 combinations across four pages, light and dark, 100% and 200% root text at 320, 360, 390, 640, 768, 900, 1024, 1152, 1280 and 1440 CSS px. No page overflow, duplicate IDs or undersized measured action targets, counting associated labels. Checked expanded disclosures and inspected desktop, tablet and phone captures. |
| Navigation and accessibility | Keyboard checks at 320 and 1280 in both themes included skip, focus return, menus, ranges, tabs and Escape. The 2px focus ring and 3px offset passed at 199 mobile and 194 desktop stops per theme. Minimum sampled resting text contrast was 5.74 in light and 9.43 in dark. Both fonts loaded. A 390px emulated touch journey covered all four pages in both themes. |
| Sampler and discovery | Confirmed six pads, 24 distinct waveform patterns, case-insensitive tag, description and ID matches, category intersection, empty reset, selection routing and unknown-ID fallback. Checked the GitHub destination against the checkout origin and an HTTP 200 response. |
| Transport and outputs | At 320 and 1280 in both themes, checked single-preview replacement, restart, pause, resume, completion, reduced motion, mute, zero gain, edits, defaults, reset, blocked playback, copy with an isolated clipboard stub, manual fallback, failed export, retry and stale-result suppression. |
| Reuse | The 1280px light component sheet produced identical full-page PNGs before and after sharing styles, data and controls. Rechecked its playback, customization, expansion and React copy. Run `python3 docs/components/sync.py --check` from the root to verify the shared generated files. |

Still unverified are browser-level zoom, screen readers, other engines, physical devices and clipboard permissions. Audio quality, actual pause scheduling, WAV integrity and working package examples require later phases. Listening and real-device review remain release gates.

**Owner decision** — approve the four pages and the playback behavior or request revisions. Phase 5 has not started.
