# Pipiu

**Little sounds. Big feelings.**

Pipiu is a planned open-source library of 24 original UI sounds for developers and designers. Find a cue by the action it accompanies, hear it, adjust it, then copy the code or take a WAV into a prototype.

**Phase 5 · Scaffolding ready for owner review.** The [four approved page designs](docs/pages/review.html), [components](docs/components/review.html) and [foundations](docs/foundations/review.html) open directly from disk. The designs simulate playback and WAV actions. The app serves four infrastructure checks only. No engine, presets, downloads, published packages or live site exist yet.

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
| `pnpm test`                               | Run Vitest for Node imports, peer boundaries and token generation                                              |
| `pnpm test:e2e`                           | Build, serve the export on loopback port 4173 and run Playwright in Chromium, Firefox and WebKit               |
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
| [Architecture](docs/ARCHITECTURE.md)                  | Package boundaries, browser limits and API proposal          |
| [Roadmap](docs/ROADMAP.md)                            | Ordered phases and exit criteria                             |
| [Decision log](docs/DECISIONS.md)                     | Rationale, assumptions and questions for the owner           |
| [Agent guide](AGENTS.md)                              | Working agreements for contributors using AI                 |
