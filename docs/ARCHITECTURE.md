# Proposed architecture

A pnpm workspace keeps the public audio library independent from the website. Use strict TypeScript throughout. Resolve current stable, mutually compatible versions at scaffolding time, record Node and pnpm versions and commit the lockfile. No versions or package ownership have been verified in Phase 1.

## Ownership and dependencies

| Path | Responsibility | Allowed dependencies |
| --- | --- | --- |
| packages/core | Typed catalog, validation, synthesis, playback and WAV export | Browser APIs only at call time |
| packages/react | v1 useSound adapter, optional for consumers | React and core as peers to avoid duplicate runtimes and audio state |
| packages/ui | Private tokens, controls, player and presentational components | React, Lucide and styling. Accept data and callbacks, never own audio |
| apps/web | Next.js App Router, static content, search, settings, editor and download coordination | Core, UI, React adapter, Tailwind CSS |
| docs | Product and engineering specifications, design foundations | Markdown, JSON, SVG and local HTML proofs |

Start core with a public index and focused modules for presets, engine and export. Keep types near their owner. Split effects only when shared. Build public packages as ESM with declarations using tsup if compatible. Keep export code tree-shakable. Prefer CSS for simple transitions. Evaluate Motion only for approved complex reactions.

## Website

Use [Next.js static export](https://nextjs.org/docs/app/guides/static-exports) for /, /sounds, /playground and /docs. Render static content at build time. Place interactive controls behind client boundaries. Use a shared layout for monitor and theme state. Resolve a playground query such as /playground?sound=bubble on the client, validate it against the catalog and offer a clear fallback for unknown IDs. No server routes, database, authentication or remote audio files.

Filter locally. Generate default waveform peak data from browser renders during the build pipeline in Phase 8, keyed by preset ID. Test for drift when recipes change. Refresh edited peaks after interaction with a bounded offline render, ignoring stale results. Keep playback usable if graphics fail. No audio constructor runs during static page generation.

## Proposed public behavior

Package names below are examples pending registry and ownership checks. These calls illustrate the intended developer experience inside a user event handler.

~~~ts
import { pipiu } from "pipiu"

pipiu.configure({ volume: 0.4, muted: false, maxPolyphony: 4 })
await pipiu.play("click")
await pipiu.play("bubble", { volume: 0.35, pitch: 1.2, duration: 150 })
~~~

- Derive SoundId from the catalog. Expose read-only metadata for browsing. Keep synthesis recipes internal. Validate unknown IDs, waveform choices, finite numbers and bounds at runtime for JavaScript callers before scheduling or allocating buffers.
- Proposed play result is a promise reporting started, muted, blocked or unavailable. Resolve when scheduling succeeds, independent of cue completion. Surface invalid arguments as documented errors. The site tracks the latest preview by ID and a completion callback or handle, clearing stale indicators on replacement.
- configure merges validated global settings without initializing audio. Proposed defaults are volume 0.4, muted false and four concurrent voices. Validate the polyphony ceiling during stress tests. The site uses one preview voice at a time.
- The same options describe volume, pitch, duration, waveform, attack, decay, sustain and release in [sound units](SOUND_GUIDELINES.md). Serialize only intentional overrides from validated state. A separate WAV export function accepts the same ID and options and returns a promise of a Blob. Finalize signatures and failure types before Phase 6 implementation.
- In React, useSound("success") would return a callback for an event handler. Never play in render or an effect. Ship the adapter alongside core and document direct calls too.

## Audio lifecycle and failure handling

1. Import and configuration remain side-effect free with respect to audio. On an explicit Play gesture, create or resume one AudioContext before awaiting other work. Follow [MDN playback guidance](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices). If suspended after interruption, require a fresh gesture. Never queue blocked previews for later.
2. Resolve preset plus overrides into a bounded schedule. Pass a BaseAudioContext, destination and start time to the same scheduler for live and offline use. Route live voices through master gain and peak protection. Fade the oldest voice at capacity. Stop and disconnect ended nodes, including interrupted voices.
3. For live edits, coalesce changes and preview on commit only after explicit playback activation. Keep a Play button available. On export, snapshot settings, allocate a fresh offline context and [render to an AudioBuffer](https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext/startRendering). Encode locally. Prevent duplicate jobs and revoke download URLs after use.
4. Detect playback, offline rendering and clipboard support separately. Offer a text explanation, manual copy or retry as appropriate. If downloads require a second gesture, present a prepared file link. Keep settings in memory if browser storage is unavailable.

## Verification boundaries

Vitest covers catalog consistency, validation, scheduling math, code generation and PCM encoding. Test Node import with no browser globals. Playwright covers real rendering, site journeys and static deep links in Chromium, Firefox and WebKit. Supplement with Safari on iOS and Chrome on Android for gesture, interruption and download behavior. Publish a compatibility matrix only after testing. Browser engines may differ in resampling, timing and output hardware. Test perceptual agreement and bounded measurements without promising bit-identical files.
