"use client"

import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@pipiu/ui"
import { useUiSound } from "../../hooks/use-ui-sound"
import { SoundLink } from "../sound-link"
import { DocCodeCard } from "./code-card"
import type { DocPageId } from "./navigation"

export type ResourcePageId = Extract<
  DocPageId,
  | "api-reference"
  | "typescript-types"
  | "browser-compatibility"
  | "troubleshooting"
  | "license"
  | "contributing"
  | "changelog"
  | "github"
>

export function ResourcePage({ pageId }: { pageId: ResourcePageId }) {
  const { playUi } = useUiSound()

  if (pageId === "api-reference") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Reference</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            API Reference
          </h1>
          <p className="mt-2 text-secondary-text">
            Core functions, playback result states, and adapter exports across all supported
            packages.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Core exports (pipiu)</h2>
          <Table>
            <TableCaption className="sr-only">Core package exports</TableCaption>
            <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
              <TableRow className="border-black/[0.06] hover:bg-transparent">
                <TableHead scope="col" className="pl-0 text-muted-foreground">
                  Symbol
                </TableHead>
                <TableHead scope="col" className="text-muted-foreground">
                  Purpose
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                ["pipiu / createPipiu()", "Play, configure, mute, stop, and dispose audio engines"],
                [
                  "pipiu/sounds/<id>",
                  "Tree-shakeable single SoundModule (.play, .render, .exportWav)",
                ],
                [
                  "createSoundPlayer(mods)",
                  "Isolated engine bundling only the passed SoundModules",
                ],
                [
                  "spatialFromInteraction(src)",
                  "Compute { x, y, distance } from pointer or element",
                ],
                [
                  "attachSound / bindSounds",
                  "DOM listener and data-pipiu-sound attribute delegation",
                ],
                [
                  "setMuted / toggleMute / setVolume",
                  "Global runtime controls shared with single sounds",
                ],
                ["exportWav / renderSound", "Offline 16-bit PCM WAV export at 44.1 or 48 kHz"],
                ["getAudioSupport()", "SSR-safe Web Audio, OfflineAudioContext, and HRTF checks"],
              ].map(([symbol, purpose]) => (
                <TableRow key={symbol} className="border-black/[0.06] hover:bg-transparent">
                  <th
                    scope="row"
                    className="py-2.5 pr-3 pl-0 text-left align-middle font-code text-code text-foreground"
                  >
                    {symbol}
                  </th>
                  <TableCell>{purpose}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <section className="grid gap-3">
          <h2 className="text-foreground">Playback result &amp; fallbacks</h2>
          <p className="text-secondary-text">
            <code>play()</code> never throws for browser autoplay blocks or missing Web Audio.
            Inspect <code>result.status</code> to keep visual feedback consistent:
          </p>
          <DocCodeCard
            title="playback-result.ts"
            text={`const result = await pipiu.play("success")

if (result.status === "started") {
  const completion = await result.playback.finished
  // "ended" | "stopped" | "replaced" | "muted" | "interrupted" | "disposed" | "failed"
} else {
  // "muted" | "blocked" | "unavailable" | "cancelled" | "failed" | "disposed"
}`}
          />
        </section>

        <section className="grid gap-3">
          <h2 className="text-foreground">Framework adapters</h2>
          <Table>
            <TableCaption className="sr-only">Framework adapter exports</TableCaption>
            <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
              <TableRow className="border-black/[0.06] hover:bg-transparent">
                <TableHead scope="col" className="pl-0 text-muted-foreground">
                  Package
                </TableHead>
                <TableHead scope="col" className="text-muted-foreground">
                  Key Exports
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                [
                  "@pipiu/react",
                  "PipiuProvider, usePipiu, useSound, usePipiuControls, SoundButton, SoundTrigger",
                ],
                [
                  "@pipiu/next",
                  "PipiuAppProvider, PipiuNextProvider, createNextSoundHandler, React exports",
                ],
                [
                  "@pipiu/vue",
                  "PipiuPlugin, createPipiuPlugin, useSound, usePipiuControls, usePipiu, SoundButton, vSound",
                ],
                [
                  "@pipiu/nuxt",
                  "createPipiuNuxtPlugin, pipiuNuxtModule, useSound, usePipiuControls, SoundButton, vSound",
                ],
              ].map(([pkg, exportsList]) => (
                <TableRow key={pkg} className="border-black/[0.06] hover:bg-transparent">
                  <th
                    scope="row"
                    className="py-2.5 pr-3 pl-0 text-left align-middle font-code text-code text-foreground"
                  >
                    {pkg}
                  </th>
                  <TableCell>{exportsList}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    )
  }

  if (pageId === "typescript-types") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Reference</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            TypeScript Types
          </h1>
          <p className="mt-2 text-secondary-text">
            Core interfaces and union types exported by <code>pipiu</code> for strict TypeScript
            applications.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Key definitions</h2>
          <DocCodeCard
            title="types.d.ts"
            text={`import type {
  AudioSupport,
  Configuration,
  PlayResult,
  Playback,
  Preset,
  SampleRate,
  SoundId,
  SoundModule,
  SoundOptions,
  SpatialOptions,
} from "pipiu"`}
          />
        </section>
      </div>
    )
  }

  if (pageId === "browser-compatibility") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Reference</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Browser Compatibility
          </h1>
          <p className="mt-2 text-secondary-text">
            Pipiu relies on standard Web Audio APIs with graceful fallbacks when optional features
            such as HRTF panning or <code>OfflineAudioContext</code> are unavailable.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Feature matrix</h2>
          <ul className="grid list-disc gap-2 pl-5 text-secondary-text">
            <li>
              <strong className="font-semibold text-foreground">AudioContext &amp; Safari:</strong>{" "}
              automatically falls back to <code>webkitAudioContext</code> when present and unlocks
              inside user gestures.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Spatial audio fallbacks:</strong>{" "}
              prefers <code>PannerNode</code> (<code>HRTF</code>), falling back cleanly to{" "}
              <code>StereoPannerNode</code>, then an equal-power <code>ChannelMergerNode</code>{" "}
              matrix, then mono distance gain.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Offline WAV &amp; Pause/Resume:
              </strong>{" "}
              requires <code>OfflineAudioContext</code>. Call <code>getAudioSupport()</code> before
              showing WAV download controls in restricted environments.
            </li>
          </ul>
        </section>
      </div>
    )
  }

  if (pageId === "troubleshooting") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Reference</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Troubleshooting
          </h1>
          <p className="mt-2 text-secondary-text">
            Common questions when integrating Web Audio UI cues across browsers and SSR frameworks.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Common scenarios</h2>
          <ul className="grid list-disc gap-3 pl-5 text-secondary-text">
            <li>
              <strong className="font-semibold text-foreground">
                <code>result.status === &quot;blocked&quot;</code>:
              </strong>{" "}
              the browser’s autoplay policy requires an active pointer or keyboard gesture. Trigger{" "}
              <code>play()</code> directly inside <code>click</code> or <code>keydown</code>{" "}
              handlers rather than timers or mount effects.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                SSR mismatch or ReferenceError:
              </strong>{" "}
              never read <code>localStorage</code> during initial render. Use{" "}
              <code>@pipiu/next</code> or <code>@pipiu/nuxt</code>, or restore preferences inside{" "}
              <code>useEffect</code> / <code>onMounted</code>.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Muted state or zero volume:</strong>{" "}
              when <code>muted: true</code> or <code>volume: 0</code>, <code>play()</code> skips
              initializing <code>AudioContext</code> and returns{" "}
              <code>{'{ status: "muted" }'}</code>.
            </li>
          </ul>
        </section>
      </div>
    )
  }

  if (pageId === "license") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Project</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            License
          </h1>
          <p className="mt-2 text-secondary-text">
            Pipiu separates its open-source sound library code from exported audio permissions,
            brand and website-specific visual assets, and bundled fonts.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Sound library, exported sounds &amp; visual assets</h2>
          <ul className="grid list-disc gap-2 pl-5 text-secondary-text">
            <li>
              <strong className="font-semibold text-foreground">
                Sound library &amp; adapters (MIT):
              </strong>{" "}
              the <code>pipiu</code> engine, framework adapters (<code>@pipiu/react</code>,{" "}
              <code>@pipiu/next</code>, <code>@pipiu/vue</code>, <code>@pipiu/nuxt</code>), and
              technical documentation are licensed under the MIT License.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Exported audio:</strong> use,
              modify, and include synthesized sounds in personal and commercial apps, games, sites,
              and prototypes. Standalone audio resale remains pending owner confirmation.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Brand &amp; website visual assets:
              </strong>{" "}
              the Pipiu name, primary logo, wordmark, sound mark icon, social cards, and the 24
              custom animated icons used on the Pipiu website to demonstrate each sound are
              website-specific assets excluded from the public sound library (formal legal exclusion
              terms pending owner confirmation).
            </li>
            <li>
              <strong className="font-semibold text-foreground">Fonts:</strong> Geist and IBM Plex
              Mono are self-hosted under the SIL Open Font License 1.1.
            </li>
          </ul>
          <div className="flex flex-wrap gap-4 pt-1">
            <SoundLink
              cue="tap"
              href="/license/"
              className="group inline-flex w-fit items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Read License page
              <ArrowRight
                className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                aria-hidden="true"
              />
            </SoundLink>
            <Link
              href="/terms/"
              onClick={(event) => playUi("tap", event)}
              className="inline-flex w-fit items-center gap-1.5 text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
            >
              Terms of Use
            </Link>
            <Link
              href="/privacy/"
              onClick={(event) => playUi("tap", event)}
              className="inline-flex w-fit items-center gap-1.5 text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
            >
              Privacy Policy
            </Link>
          </div>
        </section>
      </div>
    )
  }

  if (pageId === "contributing") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Project</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Contributing
          </h1>
          <p className="mt-2 text-secondary-text">
            Contributions that improve accessibility, engine reliability, framework ergonomics, and
            documentation are welcome. See <code>CONTRIBUTING.md</code> for the full workflow.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Local verification checks</h2>
          <DocCodeCard
            title="terminal"
            text={`pnpm install --frozen-lockfile\npython3 docs/components/sync.py --check\npnpm format:check\npnpm lint\npnpm typecheck\npnpm build`}
          />
        </section>
      </div>
    )
  }

  if (pageId === "changelog") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Project</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Changelog
          </h1>
          <p className="mt-2 text-secondary-text">
            Pre-launch engineering milestones tracked in <code>CHANGELOG.md</code> and published on
            the{" "}
            <Link
              href="/releases/"
              onClick={(event) => playUi("tap", event)}
              className="text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Releases
            </Link>{" "}
            page. All packages remain private in the workspace until owner release authorization.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Unreleased (0.1.0 preparation)</h2>
          <ul className="grid list-disc gap-2 pl-5 text-secondary-text">
            <li>
              Re-voiced all 24 procedural presets with ASMR-inspired tactile sound design, colored
              noise, bandpass sweeps, and refined spatial room intimacy.
            </li>
            <li>
              Zero-dependency core Web Audio engine with 24 procedural presets and HRTF spatial
              audio.
            </li>
            <li>
              Interactive Playground with ADSR, waveform, 2D spatial pad, and 16-bit PCM WAV export.
            </li>
            <li>
              SSR-safe adapters for React, Next.js, Vue, Nuxt, TypeScript, and browser ESM/IIFE.
            </li>
            <li>
              Complete SEO, structured data, brand kit, accessibility, security headers, and docs.
            </li>
          </ul>
          <div className="pt-1">
            <Link
              href="/releases/"
              onClick={(event) => playUi("tap", event)}
              className="group inline-flex w-fit items-center gap-1.5 font-medium text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              View the Releases page
              <ArrowRight
                className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="grid min-w-0 gap-7">
      <header>
        <p className="text-muted-foreground">Project</p>
        <h1 tabIndex={-1} className="mt-1 text-foreground">
          GitHub
        </h1>
        <p className="mt-2 text-secondary-text">
          Explore the Pipiu monorepo, inspect the synthesis recipes, build packages locally, or
          report an issue on GitHub.
        </p>
      </header>

      <section className="grid gap-3">
        <h2 className="text-foreground">Repository structure</h2>
        <DocCodeCard
          title="workspace"
          text={`packages/core     # Framework-independent engine, 24 sounds, spatializer, browser bundles
packages/react    # React hooks & components
packages/next     # SSR-safe Next.js provider & navigation cleanup
packages/vue      # Vue 3 plugin, composables, SoundButton, v-sound directive
packages/nuxt     # SSR-safe Nuxt 3/4 plugin, composables & directive
brand/            # Canonical no-mascot brand SVGs, favicons, social cards & guidelines
apps/web          # Studio website, Sound Library, Playground, Docs & internal sound demos`}
        />
      </section>

      <section className="grid gap-3">
        <h2 className="text-foreground">Open repository</h2>
        <a
          href="https://github.com/codeweb-dev/pipiu"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => playUi("click", event)}
          className="group inline-flex w-fit items-center gap-1.5 font-medium text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          github.com/codeweb-dev/pipiu
          <ArrowUpRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
            aria-hidden="true"
          />
        </a>
      </section>
    </div>
  )
}
