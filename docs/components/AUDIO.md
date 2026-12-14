# Audio components

[Try the silent specimens](review.html#audio) · [Shared contract](README.md) · [Actions](ACTIONS.md) · [Sound briefs](../SOUND_GUIDELINES.md)

## Sound card

Use an article named by its heading. In order, show identity, transport, tags and status, a dividing rule, then sibling actions. Aim for one short sentence. Align the transport and actions across equal-height grid rows, letting long names and descriptions increase height. The article has no click handler or tab stop. Tab reaches Play → Customize → Copy → Download. Customize moves focus to the selected editor heading. Return focus to the originating control on return to browsing.

| Component | Layout and treatment | Use | Avoid |
| --- | --- | --- | --- |
| Sound card · grid | Four tracks. Surface, card.radius, 1px decorative border, standard responsive inset, 16px vertical gaps. Use a 40px md hover tile with a decorative 20px category glyph. Leave 12px to the h4 name, right-aligned duration and category underneath. Use bodySmall for description and caption for two tags. Actions follow a standard top rule with 8px inset and 4px gaps | Bubble · Delight · 150 ms, water and playful | Nested buttons, hidden actions, a heavy filled tile |
| Compact sound card | Same hierarchy in 16px padding with lg radius, 8px row gaps, 32px tile and compact peaks. Keep all four targets, category and full text | Success · Feedback · 260 ms | Shrinking hit areas to fit a row |
| Sound list item | Full track width, lg radius, 16px padding, compact peaks. From 900px in the proof, arrange identity, transport and actions in 1.4fr / 1fr / auto with 24px gaps. Drop the action rule in the horizontal variant. Below that or if text needs more room, stack in source order and restore rule. Put results below the row | Notification · Communication · 275 ms | Forcing horizontal scrolling for actions |
| Audio player | Play button, 12px gap, flexible waveform, text status below. Editor adds a 44px Replay button, h4 title and duration. Controls use [button states](ACTIONS.md). Keep playback separate from copy and export | Pause and resume a slowed preview | Automatically starting the next cue |
| Waveform visualization | 48px high or 24px compact, round-ended bars in waveform ink. Scale horizontally with the player. Use static, cue-specific peaks and hide the drawing from AT. Keep duration and description visible if graphics fail | Two clusters for Success | Reusing a single generic equalizer or implying seek |
| Playback progress indicator | Active peaks plus a 2px player.playhead with 2px surface clearance, clipped to the waveform. Move linearly over cue duration. No pointer or keyboard input. Expose state as text once, never announce frame values | Frozen playhead and “Paused” | A looping sweep after completion |
| Sound category indicator | Plain bodySmall mutedText under the name, paired with the category glyph. No extra padding, stroke or interaction | Delight | An unlabeled category icon or badge that looks tappable |
| Sound duration label | Tabular bodySmall mutedText, value and ms together. Allow it to move below long names. Reflect effective duration in the editor | 275 ms | Rounding a short sound to 0 s |

Cards rest flat. Fine-pointer hover strengthens the edge. Focus within uses card.activeEdge plus the actual control’s ring. Playing and paused retain that edge with action glyph and words. Keep hover, focus and transport independent. In reduced motion, show static peaks, no moving head, the current glyph and status. Errors stay adjacent and may grow the row. Preserve independent actions even when audio fails.

## Editing and monitor controls

| Component | Structure, states and responsive behavior | Use | Avoid |
| --- | --- | --- | --- |
| Sound customization panel | Heading “Customize [name]” and Reset followed by two standard panels, 16px internal gaps. Stack when two 22rem columns and gutter cannot fit. Left holds [ranges](INPUTS.md) and an Advanced disclosure. Right holds player, selectable code and outputs. Rest, edited, invalid, rendering, success and retry apply per control | Lower Bubble’s pitch, copy only the override | Replacing a library default with an edit |
| Global volume control | Labeled Preview volume range plus percent, 12px after Mute. Expand to a full row on phones. Retain gain across navigation. Zero suppresses previews and reports why | 40% while exporting an unchanged preset | Tying volume changes to new play requests |
| Global mute control | Ghost icon button, 44px target, 20px speaker or crossed speaker. Stable “Mute previews” label with aria-pressed. Keep in reach even when navigation collapses. Show “Preview muted” on players | Unmute at the previous listening level | Replaying missed cues |

Basic controls are Sound volume, Pitch and Duration (40–1000 ms in 5 ms steps). Advanced adds a native waveform choice and Attack, Decay, Sustain and Release. Illustrative time controls use 0–1000 ms by 1 and sustain uses 0–1 by 0.01. Show the fit constraint next to them. Retain minimum fades and fit time segments proportionally to each note in the future engine. Use validated effective settings for preview, code and offline render. The review values are proposed starting points. No envelope math or rendering runs here.

## Page interactions

The approved sheet demonstrates pause and resume on all player sizes. In the [page prototype](../pages/review.html), sampler pads and compact library Play buttons start immediately at target timing. Activating again during playback restarts at zero. Playground retains Pause, Resume and a separate Replay button. The optional three-second clock there is a review aid only. All surfaces share a single preview and preserve monitor settings. The table describes the full player where pause is available.

## Transitions and recovery

| Event | What changes | What stays available |
| --- | --- | --- |
| Explicit Play | Request browser activation from this gesture. Mark playing only after scheduling succeeds. Show Pause and playing text. A started result is distinct from completion | Other cards and editor controls |
| Pause / Resume | Pause holds position. Resume continues from it on a fresh gesture. Replay starts from zero. This transport proposal needs engine review for very short cues | Same control and keyboard focus |
| Finish | Clear active peaks and ownership. Restore Replay and show Finished. No automatic repeat | Static peaks and duration |
| Select or replace | Changing editor selection cancels the active preview and loads defaults silently. Playing another card fades the old voice and starts the new one | One site preview. No layering |
| Rapid replay | Replace the old schedule, reset progress and ignore stale callbacks. Never queue taps. Cancel pending mascot reactions | Only the latest request owns status |
| Mute or zero monitor | Fade active audio, clear paused state, suppress new requests and give the reason. Unmuting or raising gain stays silent | Search, editing, copy and export |
| Adjust monitor | Ramp live gain immediately. Retain settings across site navigation | Sound options, code and WAV stay unchanged |
| Customize | Refresh code and duration as edits change. Refresh peaks from the latest render only. Coalesce auditions on commit after explicit activation when unmuted. Reset restores this preset and drops overrides | Manual Play always available |
| Copy | [Confirm only after success](DEVELOPER.md). On denial keep the exact text selectable | Focus, edits and playback |
| Export | Snapshot ID and settings, prevent duplicate jobs and show Preparing. On success offer the prepared WAV link if a second gesture is needed. On failure show an inline explanation and retry. Never report an old result as a new edit | The current editor and monitor state |
| Blocked initialization or interruption | Clear playing immediately. Show “Audio blocked. Retry Play or check browser permissions.” Require another gesture. Unsupported audio gets unavailable text. Probe export independently | Silent browsing, code and supported export paths |

The proof uses 42 illustrative bars per cue and a three-second visual clock so pauses can be inspected. Simulation settings can use target timing, block playback, deny copying or fail export. Static diagrams remain unchanged by editing. No sound is synthesized or file generated.
