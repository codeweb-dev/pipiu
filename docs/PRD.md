# Product requirements

## Outcome

Let a developer add subtle feedback to an action and a designer export that same sound without opening an audio editor. A first-time visitor should be able to hear a featured sound in one deliberate action, without setup or sign-in.

## MVP journeys and acceptance criteria

| ID | User journey | Pass condition |
| --- | --- | --- |
| P1 | Understand and try | The home page pairs the tagline and headphone bird with a plain description, featured previews, a short integration example and working links to Sounds, Playground, Docs and the verified GitHub repository. No sound on arrival. |
| P2 | Find a cue | Sounds lists exactly the [24 approved names](SOUND_GUIDELINES.md) in six groups of four. Search matches names, IDs, descriptions and tags without case sensitivity. One category filter intersects the query. Clearing both restores all 24. Zero results offers a reset. |
| P3 | Compare | Every item exposes its name, description, category, duration in ms, tags, distinct waveform, play, customize, copy and WAV actions. One click starts a short preview immediately. Another click restarts it from zero. A new cue replaces the old one. Playback shows a visible active state that clears on completion, interruption or failure. |
| P4 | Customize | Customize opens the selected preset in Playground. Volume, pitch and duration are immediately available. Advanced exposes waveform and ADSR. Pause holds position, Resume continues and Replay starts from zero. A committed change after audio activation can be heard without leaving the editor. Reset restores the selected preset and leaves monitor settings intact. |
| P5 | Take it away | Library actions use defaults. Playground preview, generated code and WAV use the same current sound settings. A copied snippet runs in a documented example. A downloaded WAV decodes and matches the displayed duration. Clipboard denial leaves selectable code. Export failure allows retry without losing edits. |
| P6 | Control listening | Shared volume and mute survive navigation and reload in the current browser. Muting fades active playback and suppresses new previews. Unmuting never replays missed cues. Monitor settings never change copied code or WAV data. |
| P7 | Integrate | A fresh consumer can install the packed core, play a cue from a button and configure volume, mute and polyphony. Typed IDs reject typos. The initial release includes a separate React adapter with a working button example. Importing on the server creates no audio resources. |
| P8 | Learn | Docs cover installation, quick start, catalog, configuration and units, JavaScript, TypeScript, React, accessibility, supported browsers, creating a custom variant, export and API return/error behavior. Examples are checked against release artifacts. |
| P9 | Use inclusively | All journeys work by keyboard and touch in light and dark themes. At 320 CSS px and 200% zoom controls stay reachable. Reduced motion keeps status legible. With sound unavailable, search, docs and copying still work. |

The [component review](components/README.md) and [four-page prototype](pages/README.md) illustrate these journeys with simulated previews and WAV outcomes. The [engine](ENGINE.md) and [24 production presets](CATALOG.md) support real playback in the internal [listening review](LISTENING.md). The owner approved the catalog in Phase 7. Phase 8 covers real previews in P1–P3 and P6, preset routing and the React integration in P7. Download, editing and transport controls in P3–P5 arrive in Phase 9. P8 and publication examples arrive in Phase 10. Physical-device and assistive technology testing remain release gates. Local verdicts, notes, sequences and comparisons are review tools outside MVP scope.

## Boundaries

The first release is a static website and a browser sound library. Custom creation means shaping an existing preset. No arbitrary graph editor, saved collections, account, cloud storage, subscription, MCP server, community sharing or native SDK. No backend, paid API or tracking service is required.

Validate by observing a developer complete P1 → P2 → P7 and a designer complete P2 → P4 → P5. Record points of confusion, listen for fatigue and repeat the tasks with mute enabled. See the [roadmap](ROADMAP.md) for technical gates.
