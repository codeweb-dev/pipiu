# Motion

State and accessible text change immediately. Never delay input, navigation or audio for an animation. Durations in [motion](tokens.json) are milliseconds. Use easeOut cubic Bézier (0.2, 0, 0, 1) unless specified.

| Token | Time | Behavior |
| --- | ---: | --- |
| instant | 0 | Focus, validation, mute and interruptions update in place. |
| micro | 160 | Crossfade a state glyph, retaining its label. |
| press | 100 | Scale to 0.98 around center while held. Return on release or cancel in the same time. Keep hit bounds fixed. |
| hover | 120 | Change fill for a fine pointer. No sound or movement. |
| page | 200 | Fade incoming content once. Place focus immediately. |
| bounce | 280 | Lift the bird at most 4px and settle once after deliberate play. |
| success | 360 | Lift wings and reveal one spark after confirmed completion. Hold the final pose. |
| waveform | cueDuration | Reveal active peaks linearly once over the actual scheduled cue. Stop immediately on end, replacement, mute or failure. |
| reduced | 0 | Swap directly to still states. |

Use a damped spring for the bird's return only (mass 1, stiffness 500, damping 32, zero initial velocity). Spend the first third on lift, then settle within the remaining budget. Cap displacement at 4px and snap to rest at the deadline. A new action replaces a pending reaction. No ambient loops, flashing or automatic sound.

Honor prefers-reduced-motion on load and on change. Cancel movement and fades, keep the still expression, static peaks, active icon and visible playback status. Motion preference never changes the audio setting.
