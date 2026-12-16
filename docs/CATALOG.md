# Pipiu production sounds

All 24 production presets use tactile, ASMR-inspired procedural synthesis with colored noise (`white`, `pink`, `brown`), dynamic low-pass/band-pass filter sweeps, rounded ADSR envelopes, and per-preset spatial profiles (`room`, `depthBias`, and 3D trajectory). The previous preset definitions are preserved internally in [the legacy archive](../packages/core/src/presets/legacy/index.ts) for reference or comparison.

## Recipes

All presets use pitch `1×` and their own combination of oscillators, colored textures, dynamic filters, and gain curves by default. Gain is linear. ADSR lists attack and decay in ms, sustain as a fraction, and release in ms.

Every preset supports volume `0–1`, pitch `0.5–2`, duration `40–1000` ms, sine or triangle waveform override, attack/decay/release `0–1000` ms, and sustain `0–1`. Pitch also scales noise filter cutoffs. See [the engine contract](ENGINE.md) for the typed catalog and [design principles](SOUND_GUIDELINES.md) for the family relationships.

### [Interaction](../packages/core/src/presets/defs/interaction.ts)

| Name and ID     | Description                             |  ms | Gain | ADSR               | Design                                                                                                   |
| --------------- | --------------------------------------- | --: | ---: | ------------------ | -------------------------------------------------------------------------------------------------------- |
| Click · `click` | A soft, crisp mechanical switch click   |  55 | 0.56 | 1 / 14 / 0.12 / 36 | Filtered sine housing body (`440→185 Hz`), crisp triangle leaf, white micro-contact burst, pink settle.  |
| Tap · `tap`     | A soft, cushioned silicone tap          |  75 | 0.54 | 3 / 20 / 0.18 / 48 | Low-passed silicone thump (`310→136 Hz`), warm triangle surface, swept brown cushion, delicate pink pat. |
| Hover · `hover` | A delicate, barely audible tactile tick |  42 | 0.50 | 2 / 11 / 0.14 / 24 | Whisper-light sine tick (`980→640 Hz`), swept pink brush (`2.6→1.6 kHz`), warm brown sub-cushion.        |
| Pop · `pop`     | A rounded, buoyant bubble pop           | 105 | 0.72 | 5 / 24 / 0.28 / 66 | Elastic sine scoop (`225→182→590→530 Hz`), round sub-bloom, glossy triangle overtone, pink air burst.    |

### [Feedback](../packages/core/src/presets/defs/feedback.ts)

| Name and ID           | Description                               |  ms | Gain | ADSR                 | Design                                                                                                    |
| --------------------- | ----------------------------------------- | --: | ---: | -------------------- | --------------------------------------------------------------------------------------------------------- |
| Success · `success`   | A warm, harmonious two-note confirmation  | 270 | 0.92 | 9 / 44 / 0.44 / 138  | Overlapping `494→622 Hz` major third, felt-mallet triangle attack, `311 Hz` fifth bed, soft upper sheen.  |
| Error · `error`       | A soft, muted double wood knock           | 195 | 0.86 | 5 / 32 / 0.24 / 82   | Two descending low-passed knocks (`345→248 Hz` then `275→182 Hz`), damped wood triangles, brown thuds.    |
| Warning · `warning`   | A gentle, hollow two-beat pulse           | 220 | 0.78 | 10 / 26 / 0.34 / 64  | Evenly spaced hollow bends (`355→394→382 Hz`), band-passed odd triangle partials, soft pink mallet puffs. |
| Complete · `complete` | A three-note sequence with a clean finish | 350 | 0.96 | 10 / 48 / 0.48 / 162 | Overlapping `370`, `466`, `554 Hz` triad, `277 Hz` octave bed, glass harmonic bloom, pink tactile finish. |

### [Navigation](../packages/core/src/presets/defs/navigation.ts)

| Name and ID     | Description                           |  ms | Gain | ADSR                | Design                                                                                                  |
| --------------- | ------------------------------------- | --: | ---: | ------------------- | ------------------------------------------------------------------------------------------------------- |
| Open · `open`   | A smooth, airy unfolding rise         | 165 | 0.78 | 22 / 36 / 0.46 / 88 | Rising sine (`235→590 Hz`), swept pink unfolding air (`620→2900 Hz`), triangle harmonic, brown velvet.  |
| Close · `close` | A soft, cushioned closing glide       | 140 | 0.76 | 10 / 34 / 0.30 / 86 | Low-passed descending sine (`465→168 Hz`), receding pink air, soft brown felt latch, damped triangle.   |
| Back · `back`   | A subtle reverse pull and soft settle | 130 | 0.76 | 6 / 26 / 0.28 / 72  | Reverse-envelope pink pull (`1950→780 Hz`), triangle pickup, descending `440→288 Hz` pluck, soft trail. |
| Swipe · `swipe` | A silky, directional air sweep        | 155 | 0.85 | 26 / 28 / 0.44 / 86 | Satin swept pink ribbon (`780→2650→950 Hz`), warm brown undercurrent, soft `540→380 Hz` tonal settle.   |

### [Controls](../packages/core/src/presets/defs/controls.ts)

| Name and ID               | Description                              |  ms | Gain | ADSR               | Design                                                                                                  |
| ------------------------- | ---------------------------------------- | --: | ---: | ------------------ | ------------------------------------------------------------------------------------------------------- |
| Toggle On · `toggle-on`   | A crisp, springy mechanical snap on      |  95 | 0.62 | 3 / 20 / 0.24 / 64 | Springy `320→660→624 Hz` latch, pink thumb slide, triangle snap, white switch impulse, `1248 Hz` ring.  |
| Toggle Off · `toggle-off` | A soft, cushioned mechanical release off |  90 | 0.60 | 4 / 20 / 0.22 / 62 | Relaxing `590→305→322 Hz` spring, muted triangle release, swept pink puff, warm brown resting thud.     |
| Select · `select`         | A delicate, crystalline selection tick   |  82 | 0.56 | 3 / 20 / 0.22 / 54 | Polished `690→740 Hz` sine pebble, octave sheen, precision white micro-tick (`3.4 kHz`), faint crystal. |
| Deselect · `deselect`     | A gentle, soft release tick              |  75 | 0.56 | 4 / 18 / 0.18 / 50 | Low-passed exhaling sine (`520→408 Hz`), muted warm triangle, swept pink brush, brown velvet cushion.   |

### [Delight](../packages/core/src/presets/defs/delight.ts)

| Name and ID                 | Description                                  |  ms | Gain | ADSR                | Design                                                                                                       |
| --------------------------- | -------------------------------------------- | --: | ---: | ------------------- | ------------------------------------------------------------------------------------------------------------ |
| Sparkle · `sparkle`         | Soft, shimmering glass particles in sequence | 320 | 0.88 | 6 / 44 / 0.32 / 154 | Staggered `622`, `932`, `831 Hz` chimes, crystalline bell partials (`1868`–`3732 Hz`), `415 Hz` warm base.   |
| Bubble · `bubble`           | A natural, rounded water droplet             | 145 | 0.76 | 6 / 34 / 0.26 / 84  | Minnaert droplet curve (`275→225→890→665 Hz`), liquid sub-cavity, surface tension sine, pink splash, glint.  |
| Heart · `heart`             | A warm, gentle double heartbeat              | 260 | 0.74 | 14 / 34 / 0.30 / 96 | Low-passed lub-dub (`195→108 Hz`, `225→128 Hz`), speaker-warmth octaves, deep brown chest thumps.            |
| Achievement · `achievement` | A rich, uplifting harmonic progression       | 470 | 0.98 | 9 / 54 / 0.50 / 180 | Rising `311`, `466`, `554`, `740 Hz` progression, `370 Hz` foundation, `932 Hz` third, glass crown, shimmer. |

### [Communication](../packages/core/src/presets/defs/communication.ts)

| Name and ID                   | Description                        |  ms | Gain | ADSR                 | Design                                                                                                  |
| ----------------------------- | ---------------------------------- | --: | ---: | -------------------- | ------------------------------------------------------------------------------------------------------- |
| Notification · `notification` | A delicate, resonant glass chime   | 285 | 0.82 | 7 / 64 / 0.26 / 204  | Glass-bar `554 Hz` + `557 Hz` acoustic beating twin, `277 Hz` warmth, upper partials, pink felt strike. |
| Send · `send`                 | A smooth, lightweight rising glide | 165 | 0.80 | 10 / 34 / 0.36 / 112 | Rising `385→945 Hz` curve, swept pink tail (`950→3400 Hz`), brown thumb push, warm lower contour.       |
| Receive · `receive`           | A soft, cushioned incoming landing | 185 | 0.84 | 7 / 32 / 0.38 / 118  | Descending `745→402 Hz` arc, cushioned `275→194 Hz` landing, brown pillow, pink breeze, harmonic smile. |
| Message · `message`           | A playful, warm double bubble pop  | 225 | 0.84 | 7 / 28 / 0.34 / 94   | Two rounded pops (`415` then `466 Hz`), crisp pink bursts, warm `233 Hz` body, playful octave overtone. |

## Measured stereo signals · 44.1 kHz

Measured from the pure-Node deterministic 44.1 kHz stereo spatial render in [the waveform generator](../apps/web/scripts/waveforms.ts) (`intensity = 0.75`, `distance = 0.35`). Peak and RMS use full scale `= 1`. Zero clipped or invalid samples and near-zero endpoints (`<= 0.000002`) across all 24 presets.

| ID             |  ms |   Peak |    RMS |        DC |     Edge |
| -------------- | --: | -----: | -----: | --------: | -------: |
| `click`        |  55 | 0.1127 | 0.0170 | -0.000031 | 0.000000 |
| `tap`          |  75 | 0.1124 | 0.0208 | -0.000037 | 0.000001 |
| `hover`        |  42 | 0.0470 | 0.0090 | -0.000014 | 0.000000 |
| `pop`          | 105 | 0.0853 | 0.0256 |  0.000241 | 0.000001 |
| `success`      | 270 | 0.1363 | 0.0317 | -0.000003 | 0.000001 |
| `error`        | 195 | 0.1272 | 0.0257 |  0.000069 | 0.000002 |
| `warning`      | 220 | 0.1091 | 0.0230 |  0.000001 | 0.000001 |
| `complete`     | 350 | 0.1589 | 0.0299 | -0.000004 | 0.000001 |
| `open`         | 165 | 0.0752 | 0.0218 | -0.000012 | 0.000000 |
| `close`        | 140 | 0.0897 | 0.0212 | -0.000006 | 0.000001 |
| `back`         | 130 | 0.1206 | 0.0217 | -0.000007 | 0.000002 |
| `swipe`        | 155 | 0.0765 | 0.0156 |  0.000000 | 0.000001 |
| `toggle-on`    |  95 | 0.0868 | 0.0179 | -0.000020 | 0.000000 |
| `toggle-off`   |  90 | 0.0952 | 0.0177 |  0.000028 | 0.000001 |
| `select`       |  82 | 0.0975 | 0.0169 |  0.000008 | 0.000000 |
| `deselect`     |  75 | 0.0774 | 0.0150 |  0.000015 | 0.000000 |
| `sparkle`      | 320 | 0.0841 | 0.0188 |  0.000004 | 0.000001 |
| `bubble`       | 145 | 0.1253 | 0.0274 | -0.000027 | 0.000001 |
| `heart`        | 260 | 0.1536 | 0.0347 |  0.000036 | 0.000001 |
| `achievement`  | 470 | 0.1369 | 0.0273 |  0.000009 | 0.000000 |
| `notification` | 285 | 0.1323 | 0.0241 | -0.000001 | 0.000000 |
| `send`         | 165 | 0.1083 | 0.0194 |  0.000021 | 0.000000 |
| `receive`      | 185 | 0.0899 | 0.0194 |  0.000003 | 0.000001 |
| `message`      | 225 | 0.1299 | 0.0244 |  0.000003 | 0.000001 |
