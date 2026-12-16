# Decision log

Phase 1 records owner requirements and working recommendations separately. For changes, append the phase, decision, reason, impact and superseded entry. Keep the corresponding specification current.

## Established by the brief

| ID  | Decision                                          | Reason and consequence                                                                                              |
| --- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| D01 | Monochrome identity and white headphone bird      | The approved board anchors recognition across themes. Avoid darkening the character or reusing third-party artwork. |
| D02 | Original procedural sounds and offline WAV export | Developers and designers need the same customizable cue. Share synthesis and test both paths.                       |
| D03 | Independent TypeScript core in a monorepo         | JavaScript users should not need React. Keep React bindings and website UI separate.                                |
| D04 | Ordered phases with design before implementation  | Review tokens, components and full flows before scaffolding. No production code in Phase 1.                         |

## Working recommendations

| ID  | Choice                                                                 | Trade-off                                                                                                   |
| --- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| R01 | Static Next.js site, local search, four routes                         | A small catalog needs no service. Omit Collections until there is a defined use case.                       |
| R02 | Separate monitor settings from sound settings                          | A quiet listening environment should not change the exported file. Label both controls explicitly.          |
| R03 | One site preview at a time, bounded overlap for consumers              | Prevent accidental layering while comparing sounds. Rapid replacement needs fades.                          |
| R04 | Precompute default peaks in a browser build step                       | Accurate waveforms without activating visitor audio. Adds a browser requirement to the site build pipeline. |
| R05 | Use the original UI type direction and original lettering for the mark | Stable cross-platform proportions. Check license notices and small-size legibility in Phase 2.              |
| R06 | Tune by ear with quantitative guardrails                               | Durations, editor bounds and WAV format are proposals. Revisit them after the first listening pass.         |

## Phase 2 decisions

| ID  | Decision                                                                                                                      | Reason and consequence                                                                                                                             |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| D05 | Owner approved Pipiu, “Little sounds. Big feelings.”, custom lettering and the original rounded UI direction. Supersedes R05. | Preserve the board's character across platforms. Use original vector paths and IBM Plex Mono for code. Retain the OFL notices when bundling fonts. |
| D06 | Ship the separate React adapter in v1.                                                                                        | Support React users from launch while keeping core framework independent. Include a packed React consumer in acceptance tests.                     |
| D07 | Owner selected MIT as the code license direction.                                                                             | Confirm copyright and separate sound and brand terms before distribution. No license grant added here.                                             |
| D08 | Use Figma and a framework-independent JSON source.                                                                            | Starter MCP quota interrupted file setup. Local SVGs, proofs and transfer instructions carry the review until canvas access returns.               |
| D09 | Light first, monochrome feedback, strong edge on pressed secondary controls.                                                  | The normal dark edge fails against pressed fill. Strong ink preserves contrast. Pair statuses with shapes and text.                                |

## Phase 3 decisions

| ID  | Decision                                                                                                          | Reason and consequence                                                                                                                                                                                                   |
| --- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D10 | Owner approved the local Phase 2 artwork and foundations on 2026-12-13.                                           | Use the existing masters, white bird, monochrome roles and type scale. This completes the foundation review in D05 and D08.                                                                                              |
| D11 | Keep a local, directly openable [component proof](components/review.html) and a [sync check](components/sync.py). | Figma Starter MCP quota still blocks discovery. Generate review CSS and examples from the local sources so file access needs no server. Bundle the two Latin webfonts with their OFL notices. No canvas changes claimed. |
| D12 | Use sibling actions, one visible preview at a time and separate monitor and recipe controls. Refines R02 and R03. | People can compare sounds and export defaults or edits independent of listening levels. Keep playback, copy and export feedback separate.                                                                                |
| D13 | Demonstrate pause and resume on a slowed visual clock with an optional target-time mode.                          | Most cues finish before a second tap. Confirm this transport proposal with the owner and revisit scheduler feasibility in Phase 6. No public API change here.                                                            |
| D14 | Grid, compact and list are review variants. Favorite stays future-only.                                           | These examples do not add saved collections, persistence or new MVP routes.                                                                                                                                              |

## Phase 4 decisions

| ID  | Decision                                                                                                         | Reason and consequence                                                                                                                                                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D15 | Owner approved the local Phase 3 components on 2026-12-14. Use the compact variant for the library. Refines D14. | Keep all metadata and actions visible while fitting three cards per desktop row. Reuse the approved local fonts, artwork, tokens and controls.                                                                         |
| D16 | Short cues restart on each activation. Reserve pause and resume for Playground. Refines D12 and D13.             | Fast comparisons need immediate replacement. Keep one preview active and provide a separate Replay action in the editor. The slower review clock never changes the sound duration, copied settings or export.          |
| D17 | Lead with six sampler pads, one per category, and link the selection to a code example and Playground.           | A visitor can try a sound in one step. The full library and Documentation remain reachable from the same header. The [page proof](pages/review.html) runs locally because the Figma Starter quota still blocks access. |
| D18 | Link the prototype to the checkout’s [GitHub origin](https://github.com/codeweb-dev/pipiu).                      | Its public URL returned HTTP 200 during review. Recheck the release destination and publishing rights before launch.                                                                                                   |

## Phase 5 decisions

| ID  | Decision                                                                                                                                   | Reason and consequence                                                                                                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D19 | The owner approved all four local Phase 4 designs, layouts, branding, mascot, components and interactions on 2026-12-14. Confirms D15–D17. | [The prototype](pages/review.html) is the visual source of truth. Only a route and asset verification shell belongs in Phase 5. Keep simulated audio out of the app.                                                                                                               |
| D20 | Adopt the static workspace in R01 and the [verified versions](ARCHITECTURE.md).                                                            | Use directory indexes for direct links and a private UI source package. Pin TypeScript 6.0.3 for lint compatibility. Compose ESLint 10 rules directly to keep every peer satisfied. Keep Next’s generated contributor instructions disabled so the root guide stays authoritative. |
| D21 | Keep all workspaces private. Use provisional names `pipiu` and `@pipiu/react` with ESM and types.                                          | The registry latest endpoints returned 404 on 2026-12-14. That establishes no ownership. The React adapter peers on the local core and React ^19. Revisit the core peer range and packed consumers before distribution.                                                            |
| D22 | Generate production styles and copy approved assets during dev startup and build.                                                          | The JSON and masters stay canonical, the proof pages stay directly openable and no generated copies need review. The theme follows the system until explicitly switched within the session.                                                                                        |
| D23 | Apply the owner’s MIT direction to source code with a collective contributor notice. Supersedes D07.                                       | Keep [audio output, artwork and font permissions](LICENSING.md) distinct. Confirm the exact credit and remaining distribution terms before release.                                                                                                                                |

## Phase 6 decisions

| ID  | Decision                                                                                                                                                        | Reason and consequence                                                                                                                                                                         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D24 | The owner approved Phase 5 on 2026-12-14, including the monorepo, dependencies, tooling, tokens, brand assets and validation.                                   | Keep pinned versions, separate packages and existing route checks.                                                                                                                             |
| D25 | Use a promise for start outcomes and a handle for completion. Default to replacement, with explicit overlap and a maximum of eight voices. Refines R03 and D16. | UI sounds restart immediately. Deliberate overlap shares gain and replaces the oldest voice. Muting cancels active and pending playback.                                                       |
| D26 | Schedule live sources directly. On first resume, render the same recipe offline and start at the saved offset. Resolves D13.                                    | Avoid rendering on ordinary triggers. Pause affects only one voice. First resume incurs render latency and requires offline support.                                                           |
| D27 | Use temporary diagnostic IDs and [a local review harness](ENGINE.md) outside the site.                                                                          | Exercise the real API and measure signals before tuning the production catalog. Monitor gain stays outside the recipe. Keep the production catalog and WAV encoding in their scheduled phases. |

## Phase 7 decisions

**D28 · 2026-12-14.** The owner approved Phase 6 including the core engine, public API, diagnostic harness, procedural synthesis architecture, resource management and validation. Preserve the asynchronous contract and shared scheduler for production.

**D29 · Production registry.** Supersedes the temporary public IDs in D27. Bind one shared engine factory to separate production and diagnostic registries. Expose only frozen metadata, ranges and waveform choices alongside the existing production playback API. This preserves diagnostic tests without shipping the fixtures.

**D30 · Tuning.** Refines R06. Preserve all brief timings and tags. Use register, note spacing, bends and selective upper layers to distinguish related actions. Keep frequent controls quieter than rewards. [Measured levels](CATALOG.md) guide tuning and leave room for overlap. Owner listening remains the acceptance gate.

**D31 · Internal review.** Reuse the diagnostic server and approved local assets for a [separate review page](LISTENING.md). Sequence playback waits for real completion, with 600 ms between cues. Set preview gain to 30% here. Keep reviews and their sound settings on this browser, with manual copy for feedback. This adds no public route or storage requirement to the product.

**D32 · 2026-12-14.** The owner approved Phase 7, including all 24 original production sound presets, their sound identities, procedural synthesis recipes, production catalog, listening review harness and technical validation. Phase 8 uses these approved defaults.

## Phase 8 decisions

**D33 · Shared preview transport.** A layout-owned React provider wraps one core engine. Navigation stops its active and pending preview while preserving the context and configuration. The newest request owns its playback indicator. Completion comes from the core handle. Browser-local preferences persist monitor settings independently of recipes and snippets.

**D34 · Static waveform cache.** Render every production default with the shared offline scheduler at 44.1 kHz in Chromium. Store normalized, quantized peaks in the app and verify them against a fresh render in Playwright. Static builds and visitors can display the waveforms without launching an offline or live context.

**D35 · Production page boundaries.** Preserve the approved composition and replace simulation labels and diagnostics with real outcomes. Show original defaults and a live preview in Playground. Mark WAV controls unavailable until Phase 9. The installation example uses the local checkout and the verified repository is the only external navigation link.

**D36 · 2026-12-14.** The owner approved Phase 8, including the production website, responsive layouts, sound library, React adapter, real audio integration and waveforms, branding implementation and reported validation. The owner authorized Phase 9.

## Phase 9 decisions

**D37 · Audition.** A parameter edit or preset change stops active and pending playback. Play original auditions the approved recipe. Replay restarts the active audition from zero, and Resume applies to the current paused handle. ADSR time requests stay within catalog ranges and the scheduler fits them proportionally to each note.

**D38 · Recipe overrides.** Store validated differences from preset defaults per sound under a versioned browser key. Reset removes only that sound’s overrides. Invalid entries fall back to the catalog. The site keeps theme and listening settings in their existing storage keys.

**D39 · Offline output.** Use the same scheduler for preview, waveform and export. The site generates mono 16-bit PCM at 44.1 kHz. The core also renders at 48 kHz. WAV encoding preserves recipe gain and bypasses the live master gain and voice fader. Default peaks come from the static cache. Edited peaks come from debounced renders, and an eight-buffer cache lets export reuse that audio. Keep the prepared download link available for browsers that require another gesture.

## Phase 9.5 decisions

**D40 · 2026-12-14.** The owner approved Phase 9 and requested a visual and copy review before Phase 10. Preserve the four routes, approved art, recipe data, scheduler, private React integration and WAV format. Rewrite the short descriptions in the shared catalog so search and the offline proof show the same words.

**D41 · Typography and appearance.** Supersedes the UI type and appearance portions of D05, D09, D22 and D38. Use one self-hosted Google Sans Flex variable file at weights 400–700 and IBM Plex Mono for code. A fixed light canvas keeps the monochrome palette consistent. Ignore legacy appearance preferences. Retain independent preview settings and saved edits.

**D42 · Sampler.** Refines D15 and D17. The [reference study](BRANDING.md#reference-study) informed the narrow content width, compact navigation and closely spaced pads. Put Browse sounds beside the sampler and link the selected preset directly to Playground. Keep 44px targets, visible focus and reduced motion. The [review](pages/README.md) awaits owner approval.

**D43 · Sampler first.** Supersedes the six-pad layout in D17 and D42. The owner requested all 24 sounds above a paragraph-sized introduction. Use a 648px center column, short labels and the same action icons in Home and Sounds. Wider examples show pitch, WAV and JavaScript side by side. The comparison starts at Bubble and offers 0.75×, 1× and 1.25× pitch. Tapping a tile restores its original pitch. The Playground link carries the sound ID alone to protect saved edits.

**D44 · Compact layouts.** Refines D15 and D41. Use Google Sans Flex at 400, 500 and 600 for the interface, with mono reserved for code. Keep 44px targets even when reducing whitespace. Default to rows for comparing sounds and retain the grid. Put the preview before settings for phone users. Collapse the Docs sidebar to a disclosure at narrow widths. See [desktop and mobile captures](pages/README.md#production-review). The redesign needs owner approval before Phase 10.

**D45 · Tactile monochrome polish and mascot integration.** Refines D41–D44 after reviewing `jiggicons.com` and `madebyallen.fun`. Tighten Google Sans Flex scale and negative tracking while keeping IBM Plex Mono exclusively for code. Replace heavy gray slabs with pure white surfaces, `1px` hairline borders (`#EAEAEA`), crisp `#0F0F0F` ink, hardware-fader sliders, framed code blocks with `Copy` → `Check` confirmation, and subtle spring micro-interactions (`(0.34, 1.56, 0.64, 1)`). Pair the pitch workbench with a live waveform preview and integrate the reactive white headphone bird across Home, Sounds, Playground and Docs without adding audio initialization on load. Pending owner approval before Phase 10.

**D46 · 2026-12-16 · Geist UI typography.** Supersedes the UI typeface portion of D41, D44 and D45. Replace Google Sans Flex with one self-hosted Geist variable WOFF2 file (weights 400–600 for UI, SIL OFL 1.1) while keeping IBM Plex Mono exclusively for code. Retain the existing type scale, negative tracking, fixed light canvas, mascot and audio behavior.

**D47 · 2026-12-16 · Pipiu Spatial Audio.** Add an optional, framework-independent spatialization stage to `pipiu` using native Web Audio `PannerNode` (`panningModel: "HRTF"`) with `StereoPannerNode` fallback, distance-coupled air filtering, and per-preset spatial trajectories across all 24 sounds. Keep `configuration.spatial` defaulting to `false` in the standalone core engine for backward compatibility while defaulting `PipiuProvider` on the website to `spatial: true` with local persistence under `pipiu-preview`. Support stereo 2-channel offline rendering and `encodeWav` when spatial options are active, screen-coordinate positioning via `spatialFromScreen`, global toggle in the header, and Playground 2D pad + position/distance/intensity controls with Standard vs Spatial auditioning.

**D48 · 2026-12-16 · Native default spatial audio and 24-sound acoustic refinement.** Make spatial audio the native default (`configuration.spatial = true` in core and stereo spatial rendering by default in `renderSound`/`exportWav`), remove the header Spatial on/off toggle and Playground Standard/Spatial selector, and refine all 24 presets alongside exponential pitch ramps, convex decay/release curves, flat Butterworth filter rolloff, psychoacoustic elevation shelving, and duration-neutral zero-click stereo early reflections.

**D49 · 2026-12-16 · Website native sound integration and tactile monochrome polish.** Reuse the layout-owned `PipiuProvider` engine to power spatial UI cues (`playCue` and `setMutedWithCue`) across all website interactions—buttons (`click`), navigation (`tap`), icon hover (`hover` post-unlock with cooldowns), dropdowns/disclosures (`open`/`close`), sound toggles (`toggle-on`/`toggle-off`), filters/tabs (`select`/`deselect`), clipboard copy (`success`), WAV export (`complete`), invalid/boundary actions (`error`), Home code popover (`pop`), resets (`click`), and back links (`back`)—while preventing UI cues from interrupting or overlapping Sound Library and Playground previews. Upgrade Playground selectors and the Home quick-code popover to customized monochrome Radix `Select` and `Popover` primitives alongside subtle compositor-only micro-interactions.

**D50 · 2026-12-16 · Hover sound refinement.** Replace the Hover preset’s 55 ms airy whisper with a 50 ms soft, crisp tactile touch (`"A soft, crisp tactile touch"`) built from a settling 840–565 Hz sine touch, a 2.2 kHz low-passed triangle edge, a delicate octave sheen, and a micro-contact transient, paired with a subtle `"Soft focus"` spatial profile. Add an optional per-sound `maxVoices` voice cap (`maxVoices: 1` on `hover`) in core alongside tighter website hover and per-target cooldowns, and update the Hover entry in `apps/web/lib/waveforms.json`.

**D50 · 2026-12-16 · Unified Geist 16px/24px Medium typography system.** Supersedes the multi-size and negative-tracking portion of D46. Standardize all Geist UI typography across navigation, headings, paragraphs, buttons, labels, tooltips, sound descriptions, footer links, and shadcn/ui primitives on 16px (`1rem`), 24px (`1.5`) line height, `normal` letter spacing, and Medium (`500`) default weight, reserving Semibold (`600`) for headings and emphasis at 16px and establishing hierarchy through weight, monochrome ink contrast, and spacing while keeping IBM Plex Mono exclusively for code.

**D51 · 2026-12-16 · Bold rounded animated sound icons.** Replace the 24 thin outline Lucide sound icons across Home, Sound Library, Playground, and the interactive controls demo with custom bold, rounded, filled monochrome `<SoundIcon>` SVG components (`32×32` viewBox, `fillRule="evenodd"` and scoped `<mask>` negative-space cutouts). Remove tile background inversion and active background flips on click/playback, keeping soft-gray/white tile surfaces steady while driving 24 unique GPU-composited animations (`transform`/`opacity`) synchronized to each sound's actual duration and rhythm via `--pi-dur`, with `prefers-reduced-motion` support and zero audio or layout changes.

## Owner decisions still needed

| Needed by                           | Question                                                                                                                      | Recommendation                                                                                                                        |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Before distribution                 | Should the MIT notice name a specific holder? What attribution, standalone audio resale and public artwork permissions apply? | Confirm or replace “2026 Pipiu contributors” and finalize the separate terms.                                                         |
| Before public links and publication | Which GitHub owner, npm account or scope and Vercel project should be used?                                                   | Verify pipiu and @pipiu/react, ownership and publish permissions. If unavailable, agree on scoped names and update examples together. |

No registry reservation, publication permission or deployment is implied.
