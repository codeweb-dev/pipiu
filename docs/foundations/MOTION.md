# Motion

State and accessible text change immediately. Never delay input, navigation or audio for an animation. Durations in [motion](tokens.json) are milliseconds. Use easeOut cubic Bézier (0.22, 1, 0.36, 1) by default, and the tactile spring curve (0.34, 1.56, 0.64, 1) for sampler pad jiggle, copy confirmation, slider thumbs and mascot reactions.

| Token | Time | Behavior |
| --- | ---: | --- |
| instant | 0 | Focus, validation, mute and interruptions update in place. |
| micro | 180 | Crossfade or spring-pop a state glyph, retaining its label. |
| press | 100 | Scale to 0.96 around center while held. Return on release or cancel in the same time. Keep hit bounds fixed. |
| hover | 140 | Change fill and border for a fine pointer. Sampler pads lift 2px without playing. |
| page | 200 | Fade incoming content once. Place focus immediately. |
| bounce | 320 | Lift the bird at most 2px and settle once after deliberate play. |
| success | 380 | Lift wings and reveal one spark after confirmed completion. Hold the final pose. |
| waveform | cueDuration | Reveal active peaks linearly once over the actual scheduled cue. Stop immediately on end, replacement, mute or failure. |
| reduced | 0 | Swap directly to still states. |

The listening pose tilts four degrees and settles once. A new action replaces a pending reaction. No ambient loops, flashing or automatic sound.

Honor prefers-reduced-motion on load and on change. Cancel movement and fades, keep the still expression, static peaks, active icon and visible playback status. Motion preference never changes the audio setting.
