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

| ID  | Choice                                                                   | Trade-off                                                                                                   |
| --- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| R01 | Static Next.js site, local search, four routes                           | A small catalog needs no service. Omit Collections until there is a defined use case.                       |
| R02 | Separate monitor settings from sound settings                            | A quiet listening environment should not change the exported file. Label both controls explicitly.          |
| R03 | One site preview at a time, bounded overlap for consumers                | Prevent accidental layering while comparing sounds. Rapid replacement needs fades.                          |
| R04 | Precompute default peaks in a browser build step                         | Accurate waveforms without activating visitor audio. Adds a browser requirement to the site build pipeline. |
| R05 | Use Nunito for public web typography and original lettering for the mark | Stable cross-platform proportions. Check license notices and small-size legibility in Phase 2.              |
| R06 | Tune by ear with quantitative guardrails                                 | Durations, editor bounds and WAV format are proposals. Revisit them after the first listening pass.         |

## Phase 2 decisions

| ID  | Decision                                                                                                                        | Reason and consequence                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| D05 | Owner approved Pipiu, “Little sounds. Big feelings.”, custom lettering, Nunito and SF Pro Rounded as direction. Supersedes R05. | Preserve the board's character across platforms. Use original vector paths and IBM Plex Mono for code. Retain the OFL notices when bundling fonts. |
| D06 | Ship the separate React adapter in v1.                                                                                          | Support React users from launch while keeping core framework independent. Include a packed React consumer in acceptance tests.                     |
| D07 | Owner selected MIT as the code license direction.                                                                               | Confirm copyright and separate sound and brand terms before distribution. No license grant added here.                                             |
| D08 | Use Figma and a framework-independent JSON source.                                                                              | Starter MCP quota interrupted file setup. Local SVGs, proofs and transfer instructions carry the review until canvas access returns.               |
| D09 | Light first, monochrome feedback, strong edge on pressed secondary controls.                                                    | The normal dark edge fails against pressed fill. Strong ink preserves contrast. Pair statuses with shapes and text.                                |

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

## Owner decisions still needed

| Needed by                           | Question                                                                                                                      | Recommendation                                                                                                                        |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 5 review                      | Is the scaffold approved for Phase 6?                                                                                         | Review the [exit evidence](ROADMAP.md). Agree on playback outcomes, cancellation and pause semantics before engine implementation.    |
| Before distribution                 | Should the MIT notice name a specific holder? What attribution, standalone audio resale and public artwork permissions apply? | Confirm or replace “2026 Pipiu contributors” and finalize the separate terms.                                                         |
| Before public links and publication | Which GitHub owner, npm account or scope and Vercel project should be used?                                                   | Verify pipiu and @pipiu/react, ownership and publish permissions. If unavailable, agree on scoped names and update examples together. |

No registry reservation, publication permission or deployment is implied.
