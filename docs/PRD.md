# Product requirements

## Outcome

Let a developer add subtle feedback to an action and a designer export that same sound without opening an audio editor. A first-time visitor should be able to hear any sound in one deliberate action, without setup or sign-in.

## MVP journeys and acceptance criteria

| ID | User journey | Pass condition |
| --- | --- | --- |
| P1 | Understand and try | The home page pairs the tagline and headphone bird with a plain description, all 24 labeled previews above the introduction, a pitch comparison with matching JavaScript and WAV output and working links to Sounds, Playground, Docs and the verified GitHub repository. No sound on arrival. |
| P2 | Find a cue | Sounds lists exactly the [24 approved names](SOUND_GUIDELINES.md) in six groups of four. Search matches names, IDs, descriptions and tags without case sensitivity. One category filter intersects the query. Clearing both restores all 24. Zero results offers a reset. |
| P3 | Compare | Every item exposes its name, description, category, duration in ms, tags, distinct waveform, play, customize, copy and WAV actions. One click starts a short preview immediately. Another click restarts it from zero. A new cue replaces the old one. Playback shows a visible active state that clears on completion, interruption or failure. |
| P4 | Customize | Customize opens the selected preset in Playground. Volume, pitch and duration are immediately available. Advanced exposes waveform and ADSR. Edits update the waveform silently and stop the previous preview. Play original compares against the preset. Pause holds position, Resume continues and Replay starts from zero. Each preset retains its validated browser-local overrides. Reset clears those overrides and preserves monitor settings. |
| P5 | Take it away | Library actions use defaults. Playground preview, generated code and WAV use the same current sound settings. A copied snippet runs in a documented example. A downloaded WAV decodes and matches the displayed duration. Clipboard denial leaves selectable code. Export failure allows retry without losing edits. |
| P6 | Control listening | Shared volume and mute survive navigation and reload in the current browser. Muting fades active playback and suppresses new previews. Unmuting never replays missed cues. Monitor settings never change copied code or WAV data. |
| P7 | Integrate | A fresh consumer can install the packed core, play a cue from a button and configure volume, mute and polyphony. Typed IDs reject typos. The initial release includes a separate React adapter with a working button example. Importing on the server creates no audio resources. |
| P8 | Learn | Docs cover installation, quick start, catalog, configuration and units, JavaScript, TypeScript, React, accessibility, supported browsers, creating a custom variant, export and API return/error behavior. Examples are checked against release artifacts. |
| P9 | Use inclusively | All journeys work by keyboard and touch on a fixed light canvas regardless of system appearance. At 320 CSS px and 200% zoom controls stay reachable. Reduced motion keeps status legible. With sound unavailable, search, docs and copying still work. |

The [component review](components/README.md) and [four-page prototype](pages/README.md) illustrate these journeys with simulated previews and WAV outcomes. The owner approved the [24 production presets](CATALOG.md) in Phase 7 and the production site in Phase 8. The owner approved Phase 9 editing, transport, code and WAV downloads. Phase 9.5 centers Home on a 648px sampler, with wider interactive examples. Use a list by default in Sounds, preview first in Playground and a reading column with topic navigation in Docs. Keep pitch comparisons separate from saved edits. Use Geist for UI, monospace only for code, and preserve the wordmark and white bird. Require owner approval of desktop and mobile layouts before Phase 10. P8 and publication examples remain Phase 10 scope. Physical-device and assistive technology testing remain release gates. Local verdicts, notes, sequences and comparisons are review tools outside MVP scope.

## Boundaries

The first release is a static website and a browser sound library. Custom creation means shaping an existing preset. No arbitrary graph editor, saved collections, account, cloud storage, subscription, MCP server, community sharing or native SDK. No backend, paid API or tracking service is required. A static public `/agents.md` guide (`apps/web/public/agents.md`) documents integration for external AI coding agents without altering the static architecture or product boundaries.

Validate by observing a developer complete P1 → P2 → P7 and a designer complete P2 → P4 → P5. Record points of confusion, listen for fatigue and repeat the tasks with mute enabled. See the [roadmap](ROADMAP.md) for technical gates.
