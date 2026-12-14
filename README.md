# Pipiu

**Little sounds. Big feelings.**

Pipiu is a planned open-source library of 24 original UI sounds for developers and designers. Find a cue by the action it accompanies, hear it, adjust it, then copy the code or take a WAV into a prototype.

**Phase 6 · Core sound engine ready for owner review.** Phase 5 is approved. The [engine](docs/ENGINE.md) plays eight temporary diagnostics. The [approved page designs](docs/pages/review.html), [components](docs/components/review.html) and [foundations](docs/foundations/review.html) remain offline prototypes. The app serves four infrastructure checks only. Production presets, WAV files, publishing and deployment remain ahead.

## Review the audio

After the frozen install below, run `pnpm audio` and open [Audio diagnostics](http://127.0.0.1:4174/). Start with low Preview volume and press Play. Compare Soft sine with Slow attack. Choose Two notes for Pause, Resume and Replay. Try overlap, mute and Stop all. The waveform uses real rendered samples. Stop the server before `pnpm test:e2e`.

The private workspace supports `await pipiu.play("test-sweep", { pitch: 1.2, duration: 150 })` inside a button handler. No package installation from the registry is needed. See [the API, test results and listening guide](docs/ENGINE.md). Production IDs such as `click` remain for Phase 7.

## Run locally

Use Node.js 22.18+ on the 22 line (tested with 22.22.1) and [pnpm](https://pnpm.io/installation) 12.29.0. The root manifest lists other supported Node ranges. Use Python 3 for the proof check and the static browser test server. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Home](http://127.0.0.1:3000/), [Sounds](http://127.0.0.1:3000/sounds/), [Playground](http://127.0.0.1:3000/playground/) or [Docs](http://127.0.0.1:3000/docs/). The theme button overrides the system setting until reload. Use the approved page prototype to review the future UI.

| Command                                   | Result                                                                                                         |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                | Prepare design assets and start the App Router locally                                                         |
| `pnpm build`                              | Bundle both ESM libraries and declarations, export the app to `apps/web/out` and check package imports in Node |
| `pnpm lint`                               | ESLint across source, tests and tooling with zero warnings allowed                                             |
| `pnpm typecheck`                          | Generate Next route types and check the workspaces, scripts and tests                                          |
| `pnpm test`                               | Run Vitest for the engine, Node imports, peer boundaries and token generation                                  |
| `pnpm test:e2e`                           | Build, serve the export and diagnostics on ports 4173 and 4174, then test Chromium, Firefox and WebKit         |
| `pnpm format` / `pnpm format:check`       | Apply or check Prettier while preserving the approved design files                                             |
| `python3 docs/components/sync.py --check` | Verify both offline proofs against the design sources                                                          |

Install browsers once per Playwright version with `pnpm exec playwright install --only-shell chromium firefox webkit`. On Linux add `--with-deps` for missing system libraries. The [CI workflow](.github/workflows/ci.yml) runs the checks on pushes and pull requests. For a manual static preview after building, run `python3 -m http.server 4173 --bind 127.0.0.1 --directory apps/web/out` and open [the export](http://127.0.0.1:4173/). Stop the manual server before the browser suite.

The [architecture](docs/ARCHITECTURE.md) lists workspace paths, pinned versions, generated outputs and testing boundaries. Code is [MIT licensed](LICENSE). See [separate permissions](docs/LICENSING.md) for exported audio, branding, mascot and fonts.

## Try the idea on paper

A designer searches for “bubble”, lowers its pitch and exports a WAV. A developer copies the same settings into a button handler. Both hear the same cue, even if the designer had turned down the site's preview volume.

## Project guide

| Read                                                  | For                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| [Product requirements](docs/PRD.md)                   | User journeys, release scope and acceptance tests            |
| [Branding](docs/BRANDING.md)                          | Wordmark, bird, tone and reference study                     |
| [Design system](docs/DESIGN_SYSTEM.md)                | Approved foundations, design tokens and Figma handoff        |
| [Component specifications](docs/components/README.md) | Seven groups, interaction states and validation results      |
| [Page review](docs/pages/README.md)                   | Four routes, interaction walkthrough and validation evidence |
| [Sound guidelines](docs/SOUND_GUIDELINES.md)          | The 24 sound briefs, synthesis and listening tests           |
| [Architecture](docs/ARCHITECTURE.md)                  | Package boundaries, browser limits and audio lifecycle       |
| [Roadmap](docs/ROADMAP.md)                            | Ordered phases and exit criteria                             |
| [Decision log](docs/DECISIONS.md)                     | Rationale, assumptions and questions for the owner           |
| [Agent guide](AGENTS.md)                              | Working agreements for contributors using AI                 |
