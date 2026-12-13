# Decision log

Phase 1 records owner requirements and working recommendations separately. For changes, append the phase, decision, reason, impact and superseded entry. Keep the corresponding specification current.

## Established by the brief

| ID | Decision | Reason and consequence |
| --- | --- | --- |
| D01 | Monochrome identity and white headphone bird | The approved board anchors recognition across themes. Avoid darkening the character or reusing third-party artwork. |
| D02 | Original procedural sounds and offline WAV export | Developers and designers need the same customizable cue. Share synthesis and test both paths. |
| D03 | Independent TypeScript core in a monorepo | JavaScript users should not need React. Keep React bindings and website UI separate. |
| D04 | Ordered phases with design before implementation | Review tokens, components and full flows before scaffolding. No production code in Phase 1. |

## Working recommendations

| ID | Choice | Trade-off |
| --- | --- | --- |
| R01 | Static Next.js site, local search, four routes | A small catalog needs no service. Omit Collections until there is a defined use case. |
| R02 | Separate monitor settings from sound settings | A quiet listening environment should not change the exported file. Label both controls explicitly. |
| R03 | One site preview at a time, bounded overlap for consumers | Prevent accidental layering while comparing sounds. Rapid replacement needs fades. |
| R04 | Precompute default peaks in a browser build step | Accurate waveforms without activating visitor audio. Adds a browser requirement to the site build pipeline. |
| R05 | Use Nunito for public web typography and original lettering for the mark | Stable cross-platform proportions. Check license notices and small-size legibility in Phase 2. |
| R06 | Tune by ear with quantitative guardrails | Durations, editor bounds and WAV format are proposals. Revisit them after the first listening pass. |

## Owner decisions

| Needed by | Question | Recommendation |
| --- | --- | --- |
| Phase 2 | Is there editable approved artwork, and who controls redistribution rights? | Use the supplied board as direction. If no master exists, draw original vectors for owner review. |
| Phase 5 | Should the React hook ship alongside core in v1? | Include the small adapter if the scope is available. Keep direct React integration documented either way. |
| Phase 5 | Which license and copyright holder should the repository use? How should WAV outputs and brand assets be treated? | Consider MIT for code, explicit permission for commercial use of exported sounds without attribution, and separate terms for the mark and mascot. Confirm before adding LICENSE. |
| Before public links and publication | Which GitHub owner, npm account or scope and Vercel project should be used? | Verify pipiu and @pipiu/react, ownership and publish permissions. If unavailable, agree on scoped names and update examples together. |

No registry reservation, license grant, public repository or deployment is implied by these proposals.
