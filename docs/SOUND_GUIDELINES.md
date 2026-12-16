# Sound direction and catalog

Each cue should be recognizable at modest volume and comfortable after repeated use. Favor rounded attacks, a warm fundamental, a small pitch gesture and a clean tail. Keep frequent controls quieter and shorter than celebrations. Avoid shrill alarms, long rings, borrowed samples and imitation of existing product cues.

## Original design briefs

These are starting targets for listening tests. Names are the title-cased IDs with hyphens replaced by spaces. The [production catalog](CATALOG.md) records the actual durations, settings, levels and recipe choices. The catalog below fixes membership, not final tuning.

| Category | ID | Target ms | Intended gesture | Seed tags |
| --- | --- | ---: | --- | --- |
| Interaction | click | 55 | A soft, crisp mechanical switch click | button, dry |
| Interaction | tap | 75 | A soft, cushioned silicone tap | touch, soft |
| Interaction | hover | 42 | A delicate, barely audible tactile tick | focus, light |
| Interaction | pop | 105 | A rounded, buoyant bubble pop | reveal, bounce |
| Feedback | success | 270 | A warm, harmonious two-note confirmation | confirm, bright |
| Feedback | error | 195 | A soft, muted double wood knock | invalid, gentle |
| Feedback | warning | 220 | A gentle, hollow two-beat pulse | caution, alert |
| Feedback | complete | 350 | A three-note sequence with a clean finish | finish, calm |
| Navigation | open | 165 | A smooth, airy unfolding rise | expand, panel |
| Navigation | close | 140 | A soft, cushioned closing glide | collapse, panel |
| Navigation | back | 130 | A subtle reverse pull and soft settle | return, undo |
| Navigation | swipe | 155 | A silky, directional air sweep | move, air |
| Controls | toggle-on | 95 | A crisp, springy mechanical snap on | switch, enable |
| Controls | toggle-off | 90 | A soft, cushioned mechanical release off | switch, disable |
| Controls | select | 82 | A delicate, crystalline selection tick | choose, check |
| Controls | deselect | 75 | A gentle, soft release tick | clear, uncheck |
| Delight | sparkle | 320 | Soft, shimmering glass particles in sequence | shimmer, magic |
| Delight | bubble | 145 | A natural, rounded water droplet | water, playful |
| Delight | heart | 260 | A warm, gentle double heartbeat | like, love |
| Delight | achievement | 470 | A rich, uplifting harmonic progression | reward, win |
| Communication | notification | 285 | A delicate, resonant glass chime | alert, ping |
| Communication | send | 165 | A smooth, lightweight rising glide | outgoing, lift |
| Communication | receive | 185 | A soft, cushioned incoming landing | incoming, inbox |
| Communication | message | 225 | A playful, warm double bubble pop | chat, reply |

## Phase 7 sonic vocabulary

Use a short rounded pitch gesture like a bird lifting off and settling. Favor a clear sine body with one smaller detail, such as a triangle tick, a short octave, or a puff of seeded air. Place that detail before or after the body’s loudest point. Let the body finish on its own. Reserve long overlaps for rewards.

- **Interaction and Controls** use quick attacks and light tails. Click leaves room for a lower, heavier Tap. Pop starts below the toggle pair. The toggles share tick placement and opposite bends. A faint stretched octave distinguishes Select from the more muted Deselect.
- **Feedback and Delight** share pitches around 311, 415, 466, 554, 622 and 740 Hz, with short scoops into the notes. Success rises a major third. Sparkle leaps up then answers lower. Bubble dawdles below 320 Hz before accelerating into its crest. Heart pulses unevenly while Warning keeps time. Error settles downward instead of demanding attention.
- **Navigation and Communication** use filtered air to trace movement. Swipe has the largest noise contribution. Open spreads out, Send leaves a breath behind, and Receive lands on a soft low pulse. Message uses a narrower interval and a lower register than Success.

Keep monitor gain out of the score. Compare isolated RMS, energy distribution, length and repeated use at the same monitor setting. A high, brief sound can stand out even at a low peak. Use [the review workflow](LISTENING.md) for listening decisions. All 24 still require owner approval.

## Phase 6 reference

Use [the engine contract](ENGINE.md) for exact ranges, envelope fitting and review steps. The eight `test-*` IDs remain internal technical fixtures. They do not count toward the 24 briefs. The noise-only fixture isolates filtering. Production noise-led cues include a tonal layer. The low-pass square test exercises an internal source. Public waveform overrides remain sine and triangle.

## Rendering rules

- Start with sine or softened triangle tones. Add quiet harmonics, shallow frequency modulation or low-pass filtered noise only when useful. Seed any noise identically for preview and export. Keep pitch sweeps within the supported sample rate.
- Engine bounds are volume 0–1, pitch multiplier 0.5–2 and total duration 40–1000 ms. Waveform selects sine or triangle for tonal layers. Give even noise-led cues a tonal layer. Preserve the original recipe until an override is set.
- Attack, decay and release are 0–1000 milliseconds each. Sustain is a gain fraction from 0 to 1. Fit each envelope inside its note. Reserve up to 2 ms on each edge and scale the remaining requested segments proportionally when needed. Preserve a short attack and release even at zero settings. Hold sustain for the remainder. Show effective values or constraints in the editor.
- Scale note offsets and lengths with total duration, including tails. Start and end at zero gain. Use short gain ramps for changes, mute and voice replacement. Bound summed layer levels and reserve headroom for overlap. Avoid hard clipping and automatic normalization that cancels volume edits.
- Proposed WAV format is mono 16-bit linear PCM at 44,100 Hz. Render through OfflineAudioContext with the shared scheduler, then encode a RIFF/WAVE header and little-endian samples. Round duration to the nearest frame. Site monitor gain is excluded.

## Acceptance

1. Render every default and representative extreme settings. Assert finite samples, non-silent defaults, near-zero endpoints and correct frame counts. Target isolated peak at or below −3 dBFS. Stress repeated triggers at maximum supported overlap and check pre-encoding peaks stay below full scale.
2. Decode exported files independently. Check channels, sample rate, lengths, header sizes, zero-volume silence and envelope shape. Compare timing and perceived level to live playback at unity monitor gain. Allow browser differences in sample values.
3. Audition randomized pairs on phone speakers, laptop and headphones. Repeat frequent actions 20 times at a comfortable level. Log cue, device, fatigue, clicks, masking, loudness jumps and confusion between paired actions. Retune and repeat until no distracting defects remain.
4. Pair every important outcome with visible feedback. The Hover preset is available for deliberate preview. The site never plays unsolicited hover sounds.
