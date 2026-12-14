# Pipiu production sounds · Phase 7

**The owner approved all 24 presets on 2026-12-14.** [Open the local review](http://127.0.0.1:4174/catalog.html) after starting `pnpm audio`. See the [decision log](DECISIONS.md#phase-7-decisions) for approval and the [listening guide](LISTENING.md) for the review procedure.

## Recipes

The names, descriptions, categories, seed tags and millisecond targets match the [approved briefs](SOUND_GUIDELINES.md). No substitutions or timing changes. Tap and Hover retain their soft noise components. Open and Close pair directional pitch with filtered air. Back keeps its pickup before the descending pluck. The numbers below describe the original scores. No audio samples are shipped.

All presets use pitch 1× and their own combination of oscillators, filters and gain curves by default. Gain is linear. ADSR lists attack and decay in ms, sustain as a fraction and release in ms. The duration column is both the requested length and the measured length at 48 kHz. At 44.1 kHz rounding to frames adds up to 0.0114 ms.

Every preset supports volume 0–1, pitch 0.5–2, duration 40–1000 ms, sine or triangle override, attack/decay/release 0–1000 ms and sustain 0–1. Omit the override to keep the arrangement. The engine fits ADSR to each layer except the fixed breath in Open and Send and the high glint in Bubble. Pitch also moves noise cutoffs. See [the engine contract](ENGINE.md) for the typed catalog and [design principles](SOUND_GUIDELINES.md) for the family relationships.

### [Interaction](../packages/core/src/presets/interaction.ts)

| Name and ID     | Description                        |  ms | Gain | ADSR                | Design                                                                                                  |
| --------------- | ---------------------------------- | --: | ---: | ------------------- | ------------------------------------------------------------------------------------------------------- |
| Click · `click` | Soft triangle tick over a low sine |  65 | 0.39 | 3 / 17 / 0.24 / 45  | Lighten the low body so the filtered triangle and 14 ms fleck of air can define the tick.               |
| Tap · `tap`     | Muted falling knock                |  85 | 0.45 | 4 / 23 / 0.28 / 58  | Drop from 380 to 190 Hz under a brief wooden overtone and low breath.                                   |
| Hover · `hover` | Airy filtered whisper              |  55 | 0.37 | 10 / 13 / 0.34 / 32 | Fade a 655–832 Hz pip into a narrow breath. Keep it the quietest cue.                                   |
| Pop · `pop`     | Rounded upward pitch scoop         | 110 | 0.54 | 8 / 30 / 0.38 / 72  | Dip to 217 Hz before jumping to 538. A short low pulse and delayed triangle give the scoop some weight. |

### [Feedback](../packages/core/src/presets/feedback.ts)

| Name and ID           | Description                     |  ms | Gain | ADSR                 | Design                                                                                       |
| --------------------- | ------------------------------- | --: | ---: | -------------------- | -------------------------------------------------------------------------------------------- |
| Success · `success`   | Two warm notes rising a third   | 260 | 0.79 | 10 / 42 / 0.55 / 124 | Slide into 494 then 622 Hz. Overlap the major third and tuck a 311 Hz tone under the answer. |
| Error · `error`       | Low paired knocks settling down | 190 | 0.66 | 9 / 38 / 0.37 / 88   | Two rounded drops with lower emphasis on the second and a damped triangle for definition.    |
| Warning · `warning`   | Two evenly spaced hollow pulses | 210 | 0.57 | 13 / 20 / 0.44 / 60  | Repeat a single hollow bend 105 ms apart. Soften the third partial to avoid a hard edge.     |
| Complete · `complete` | Three notes resolving softly    | 340 | 0.88 | 14 / 49 / 0.59 / 154 | Overlap 370, 466 and 554 Hz. Let a low octave support the final fifth.                       |

### [Navigation](../packages/core/src/presets/navigation.ts)

| Name and ID     | Description                               |  ms | Gain | ADSR                | Design                                                                                    |
| --------------- | ----------------------------------------- | --: | ---: | ------------------- | ----------------------------------------------------------------------------------------- |
| Open · `open`   | Widening upward sine glide                | 155 | 0.58 | 32 / 35 / 0.65 / 88 | Spread two rising contours into a 2.15 kHz low-passed breath. Pull back the leading sine. |
| Close · `close` | Short downward glide into silence         | 135 | 0.57 | 14 / 34 / 0.4 / 87  | Bring the 468 Hz glide down to 183, letting filtered noise fade first.                    |
| Back · `back`   | Low answering pluck with a short pickup   | 125 | 0.57 | 5 / 24 / 0.4 / 72   | Lead with a quick pickup, then bend the doubled pluck down and settle at 311 Hz.          |
| Swipe · `swipe` | Filtered noise arc with a soft tonal tail | 145 | 0.67 | 38 / 20 / 0.64 / 87 | Cross two bands of air. Delay the soft 390 Hz landing until the arc is underway.          |

### [Controls](../packages/core/src/presets/controls.ts)

| Name and ID               | Description                       |  ms | Gain | ADSR               | Design                                                                                |
| ------------------------- | --------------------------------- | --: | ---: | ------------------ | ------------------------------------------------------------------------------------- |
| Toggle On · `toggle-on`   | Rising spring and tiny high tick  | 105 | 0.46 | 6 / 24 / 0.39 / 75 | Spring beyond 622 Hz and settle back. Place a filtered tick near the top.             |
| Toggle Off · `toggle-off` | Falling spring and low tick       | 100 | 0.45 | 6 / 22 / 0.35 / 72 | Mirror the spring toward 345 Hz, with a lower tick at almost the same level.          |
| Select · `select`         | Centered bell with faint overtone |  90 | 0.39 | 5 / 26 / 0.34 / 59 | Round into 740 Hz. Keep the slightly stretched octave short and faint for repeat use. |
| Deselect · `deselect`     | Damped lower bell                 |  80 | 0.41 | 4 / 17 / 0.27 / 59 | Shorten the decay and damp the lower bell with a trace of air.                        |

### [Delight](../packages/core/src/presets/delight.ts)

| Name and ID                 | Description                                |  ms | Gain | ADSR                | Design                                                                                                         |
| --------------------------- | ------------------------------------------ | --: | ---: | ------------------- | -------------------------------------------------------------------------------------------------------------- |
| Sparkle · `sparkle`         | Three staggered delicate partials          | 310 | 0.77 | 9 / 44 / 0.44 / 147 | Stagger 622, 932 and 831 Hz. Two brief upper glints and a late 415 Hz landing soften the turn.                 |
| Bubble · `bubble`           | Sine droplet bending up then back          | 150 | 0.59 | 17 / 38 / 0.59 / 95 | Dip to 278 Hz, swell to 815 and curl down to 614. Ease the upper glint and let the body ring alone at the end. |
| Heart · `heart`             | Two soft bass pulses of unequal strength   | 245 | 0.79 | 14 / 31 / 0.41 / 88 | Follow the stronger bass pulse with a lighter, longer one. Brief octaves help small speakers.                  |
| Achievement · `achievement` | Ascending broken chord with a warm landing | 460 | 0.97 | 10 / 56 / 0.6 / 169 | Climb through 311, 466, 554 and 740 Hz with widening onset gaps and a low final octave.                        |

### [Communication](../packages/core/src/presets/communication.ts)

| Name and ID                   | Description                                |  ms | Gain | ADSR                 | Design                                                                                     |
| ----------------------------- | ------------------------------------------ | --: | ---: | -------------------- | ------------------------------------------------------------------------------------------ |
| Notification · `notification` | Single mellow chime with subtle modulation | 275 | 0.59 | 13 / 65 / 0.34 / 197 | Vary the chime by a few Hz around 554 after the attack. Let the upper partials fade early. |
| Send · `send`                 | Quick lift into a breathy release          | 165 | 0.59 | 12 / 37 / 0.46 / 116 | Rake upward toward 931 Hz and leave a short tail of filtered air.                          |
| Receive · `receive`           | Falling droplet with a cushioned stop      | 180 |  0.6 | 8 / 31 / 0.51 / 115  | Cushion the 776 Hz drop with a delayed low pulse, a soft triangle and a breath.            |
| Message · `message`           | Two conversational notes a step apart      | 220 | 0.61 | 9 / 30 / 0.46 / 90   | Use a lower 415–466 Hz whole step and a small gap to separate this pair from Success.      |

## Measured signals · 2026-12-14

Chromium 160, mono offline render from the shared scheduler, before preview gain. Peak, RMS, signed sample mean (DC) and maximum absolute first/last sample (edge) use full scale = 1. Hz is the sine frequency with equivalent first-difference energy relative to signal energy. This measures brightness, including noise and harmonics. It does not estimate a melody’s root note. The browser tests also render in Firefox and WebKit. Zero invalid samples, clipped samples or silent defaults at either rate in any engine.

### 44.1 kHz

| ID             | Frames | Actual ms |    Peak |     RMS |        DC |     Edge | Equivalent Hz |
| -------------- | -----: | --------: | ------: | ------: | --------: | -------: | ------------: |
| `click`        |   2867 |    65.011 | 0.08871 | 0.02038 |  0.000013 | 0.000004 |           461 |
| `tap`          |   3749 |    85.011 | 0.12372 | 0.03190 |  0.000027 | 0.000004 |           287 |
| `hover`        |   2426 |    55.011 | 0.05539 | 0.01335 |  0.000010 | 0.000000 |          1179 |
| `pop`          |   4851 |   110.000 | 0.13634 | 0.04226 | -0.000114 | 0.000002 |           347 |
| `success`      |  11466 |   260.000 | 0.22526 | 0.06098 | -0.000010 | 0.000019 |           585 |
| `error`        |   8379 |   190.000 | 0.16199 | 0.04835 |  0.000013 | 0.000010 |           322 |
| `warning`      |   9261 |   210.000 | 0.12228 | 0.03405 | -0.000013 | 0.000017 |           432 |
| `complete`     |  14994 |   340.000 | 0.22432 | 0.06165 |  0.000007 | 0.000014 |           485 |
| `open`         |   6836 |   155.011 | 0.10396 | 0.03255 | -0.000002 | 0.000003 |           919 |
| `close`        |   5954 |   135.011 | 0.10798 | 0.02908 |  0.000000 | 0.000005 |           450 |
| `back`         |   5513 |   125.011 | 0.15115 | 0.03412 |  0.000029 | 0.000006 |           432 |
| `swipe`        |   6395 |   145.011 | 0.08562 | 0.02077 |  0.000002 | 0.000004 |          1950 |
| `toggle-on`    |   4631 |   105.011 | 0.09690 | 0.02890 |  0.000051 | 0.000006 |           481 |
| `toggle-off`   |   4410 |   100.000 | 0.10038 | 0.02850 |  0.000005 | 0.000001 |           539 |
| `select`       |   3969 |    90.000 | 0.09089 | 0.02567 |  0.000005 | 0.000010 |           743 |
| `deselect`     |   3528 |    80.000 | 0.09514 | 0.02380 | -0.000004 | 0.000004 |           505 |
| `sparkle`      |  13671 |   310.000 | 0.20395 | 0.04476 |  0.000028 | 0.000002 |           787 |
| `bubble`       |   6615 |   150.000 | 0.16716 | 0.05430 |  0.000041 | 0.000014 |           477 |
| `heart`        |  10805 |   245.011 | 0.20992 | 0.05394 | -0.000037 | 0.000005 |           232 |
| `achievement`  |  20286 |   460.000 | 0.20730 | 0.05460 |  0.000013 | 0.000006 |           592 |
| `notification` |  12128 |   275.011 | 0.15589 | 0.03670 |  0.000006 | 0.000002 |           562 |
| `send`         |   7277 |   165.011 | 0.11743 | 0.03018 |  0.000022 | 0.000004 |          1069 |
| `receive`      |   7938 |   180.000 | 0.10957 | 0.03396 | -0.000007 | 0.000009 |           572 |
| `message`      |   9702 |   220.000 | 0.14754 | 0.03940 | -0.000028 | 0.000007 |           444 |

### 48 kHz

| ID             | Frames | Actual ms |    Peak |     RMS |        DC |     Edge | Equivalent Hz |
| -------------- | -----: | --------: | ------: | ------: | --------: | -------: | ------------: |
| `click`        |   3120 |    65.000 | 0.08975 | 0.02030 |  0.000015 | 0.000008 |           458 |
| `tap`          |   4080 |    85.000 | 0.12011 | 0.03204 |  0.000027 | 0.000006 |           285 |
| `hover`        |   2640 |    55.000 | 0.05449 | 0.01393 |  0.000014 | 0.000002 |          1133 |
| `pop`          |   5280 |   110.000 | 0.13716 | 0.04225 | -0.000113 | 0.000002 |           347 |
| `success`      |  12480 |   260.000 | 0.25145 | 0.06098 | -0.000001 | 0.000011 |           585 |
| `error`        |   9120 |   190.000 | 0.17831 | 0.04837 | -0.000000 | 0.000014 |           322 |
| `warning`      |  10080 |   210.000 | 0.12232 | 0.03405 | -0.000011 | 0.000014 |           432 |
| `complete`     |  16320 |   340.000 | 0.23272 | 0.06163 | -0.000001 | 0.000014 |           485 |
| `open`         |   7440 |   155.000 | 0.11170 | 0.03239 | -0.000004 | 0.000011 |           935 |
| `close`        |   6480 |   135.000 | 0.12417 | 0.03181 | -0.000003 | 0.000009 |           436 |
| `back`         |   6000 |   125.000 | 0.13413 | 0.03411 |  0.000037 | 0.000011 |           431 |
| `swipe`        |   6960 |   145.000 | 0.07670 | 0.02002 |  0.000004 | 0.000001 |          1971 |
| `toggle-on`    |   5040 |   105.000 | 0.09689 | 0.02890 |  0.000055 | 0.000011 |           479 |
| `toggle-off`   |   4800 |   100.000 | 0.10042 | 0.02842 |  0.000004 | 0.000001 |           540 |
| `select`       |   4320 |    90.000 | 0.09090 | 0.02567 |  0.000005 | 0.000010 |           743 |
| `deselect`     |   3840 |    80.000 | 0.09734 | 0.02396 | -0.000003 | 0.000004 |           504 |
| `sparkle`      |  14880 |   310.000 | 0.18139 | 0.04477 |  0.000027 | 0.000008 |           787 |
| `bubble`       |   7200 |   150.000 | 0.17678 | 0.05436 | -0.000010 | 0.000013 |           477 |
| `heart`        |  11760 |   245.000 | 0.20993 | 0.05394 | -0.000039 | 0.000001 |           232 |
| `achievement`  |  22080 |   460.000 | 0.21931 | 0.05463 |  0.000023 | 0.000001 |           592 |
| `notification` |  13200 |   275.000 | 0.16450 | 0.03671 |  0.000006 | 0.000004 |           562 |
| `send`         |   7920 |   165.000 | 0.11743 | 0.02994 |  0.000022 | 0.000003 |          1044 |
| `receive`      |   8640 |   180.000 | 0.11848 | 0.03384 | -0.000008 | 0.000008 |           572 |
| `message`      |  10560 |   220.000 | 0.15071 | 0.03940 | -0.000031 | 0.000006 |           444 |

## Comparison and limits

- At 44.1 kHz Click, Tap, Hover, Select and both toggle directions stay below 0.032 RMS. Success, Complete, Sparkle and Achievement range from 0.0448 to 0.0617 RMS. Warning repeats near the same level as Back. Error uses a lower register with more body. The loudest isolated default peak across both Chromium tables is 0.25145, about −12 dBFS.
- A separate FFT spot check on the 44.1 kHz Chromium renders used 16-bit rounded samples, zero-padded to the next power of two. The band from approximately 5 kHz up held about 3.06% of Swipe’s energy and under 0.8% for every other default. Swipe intentionally carries the most air.
- [Browser checks](../tests/catalog.spec.ts) cover both rates, every default, 0.5× and 2× pitch, half gain, silence and combined extremes of timing, gain, waveform and ADSR. Each engine renders 432 buffers for this matrix. The largest observed stress peak was below 0.495 and the largest edge below 0.0028. Absolute mean stayed below 0.025 even on stress inputs. Very short low notes can contain a fractional cycle, so their finite-window mean is higher than at defaults. Monitor gain and voice sharing only apply live.
- A first listening pass used grouped offline renders and short repeated interaction and control sequences. It informed the balance of Click, Warning, Open, Swipe and Select, Bubble’s high layer and the register of Message. Listen especially for Pop versus Toggle On, Success versus Message, and Heart on small speakers. Signal tests and this pass cannot establish long-term comfort or personal approval. All 24 await the owner’s review on real outputs.
