"use client"

import {
  ArrowRight,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@pipiu/ui"
import type { Preset } from "pipiu"
import { playgroundHref } from "../../lib/sounds"
import { SoundLink } from "../sound-link"
import { DocCodeCard } from "./code-card"
import {
  CustomizationDemo,
  PlaybackControlsDemo,
  SoundLibraryDemo,
  SpatialAudioDemo,
} from "./demos"
import type { DocPageId } from "./navigation"

export type AudioPageId = Extract<
  DocPageId,
  "sound-library" | "spatial-audio" | "customization" | "playback-controls"
>

export function AudioPage({ pageId, sounds }: { pageId: AudioPageId; sounds: readonly Preset[] }) {
  if (pageId === "sound-library") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Audio</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Sound Library
          </h1>
          <p className="mt-2 text-secondary-text">
            Pipiu includes 24 procedural UI sounds organized across six categories: Interaction,
            Feedback, Navigation, Controls, Delight, and Communication. Import the full catalog or
            individual tree-shakeable modules.
          </p>
        </header>

        <SoundLibraryDemo sounds={sounds} />

        <section className="grid gap-3">
          <h2 className="text-foreground">Tree-shakeable imports</h2>
          <DocCodeCard
            title="individual-sounds.ts"
            text={`import { bubble } from "pipiu/sounds/bubble"\nimport { toggleOn } from "pipiu/sounds/toggle-on"\nimport { catalog } from "pipiu"\n\n// Play a single imported module\nawait bubble.play()\n\n// Or inspect metadata without initializing audio\nconsole.log(catalog.length) // 24`}
          />
          <SoundLink
            cue="tap"
            href="/sounds/"
            className="group inline-flex w-fit items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Open full Sound Library with waveforms &amp; WAV export
            <ArrowRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </SoundLink>
        </section>
      </div>
    )
  }

  if (pageId === "spatial-audio") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Audio</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Spatial Audio
          </h1>
          <p className="mt-2 text-secondary-text">
            Spatialization is enabled natively by default. Each sound blends its own spatial
            trajectory with coordinates you pass via <code>spatial</code>, rendering through Web
            Audio HRTF <code>PannerNode</code> with automatic <code>StereoPannerNode</code> and
            gain-matrix fallbacks.
          </p>
        </header>

        <SpatialAudioDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">Screen &amp; element positioning</h2>
          <DocCodeCard
            title="spatial.ts"
            text={`import { pipiu, spatialFromElement, spatialFromScreen } from "pipiu"

// 1. Derive coordinates from pointer events
button.addEventListener("click", (event) => {
  void pipiu.play("click", { spatial: spatialFromScreen(event) })
})

// 2. Or anchor to an element's center (ideal for keyboard triggers)
void pipiu.play("pop", { spatial: spatialFromElement(button) })

// 3. Opt out per sound or globally
await pipiu.play("success", { spatial: false })`}
          />
        </section>
      </div>
    )
  }

  if (pageId === "customization") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Audio</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Customization
          </h1>
          <p className="mt-2 text-secondary-text">
            Shape pitch, duration, start delay, waveform, and ADSR envelope on any sound call or
            offline WAV export without mutating the preset defaults.
          </p>
        </header>

        <CustomizationDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">Options &amp; WAV export</h2>
          <Table>
            <TableCaption className="sr-only">Per-sound playback options</TableCaption>
            <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
              <TableRow className="border-black/[0.06] hover:bg-transparent">
                <TableHead scope="col" className="pl-0 text-muted-foreground">
                  Option
                </TableHead>
                <TableHead scope="col" className="text-muted-foreground">
                  Range / Effect
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                ["pitch", "0.5–2× preset frequency scale"],
                ["duration", "40–1000 ms including tail"],
                ["delay", "0–5000 ms start offset"],
                ["volume", "0–1 per-cue gain"],
                ["waveform", '"sine" or "triangle" for tonal layers'],
                ["attack, decay, release", "0–1000 ms each, proportional fit"],
                ["sustain", "0–1 envelope sustain level"],
                ["spatial", "boolean or { x, y, distance, intensity }"],
              ].map(([name, desc]) => (
                <TableRow key={name} className="border-black/[0.06] hover:bg-transparent">
                  <th
                    scope="row"
                    className="py-2.5 pr-3 pl-0 text-left align-middle font-code text-code text-foreground"
                  >
                    {name}
                  </th>
                  <TableCell>{desc}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <DocCodeCard
            title="export-wav.ts"
            text={`import { exportWav } from "pipiu"\n\nconst wav = await exportWav("bubble", { pitch: 1.1, duration: 180 }, 44100)\nconst file = new Blob([wav], { type: "audio/wav" })`}
          />

          <SoundLink
            cue="tap"
            href={playgroundHref("bubble")}
            className="group inline-flex w-fit items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Open Bubble in Playground
            <ArrowRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </SoundLink>
        </section>
      </div>
    )
  }

  return (
    <div className="grid min-w-0 gap-7">
      <header>
        <p className="text-muted-foreground">Audio</p>
        <h1 tabIndex={-1} className="mt-1 text-foreground">
          Playback Controls
        </h1>
        <p className="mt-2 text-secondary-text">
          Pipiu defaults to 40% master volume and replaces older cues automatically so rapid clicks
          stay clean. Control global mute, volume, overlap, polyphony, and pause/resume transport
          from one shared runtime.
        </p>
      </header>

      <PlaybackControlsDemo />

      <section className="grid gap-3">
        <h2 className="text-foreground">Global controls &amp; transport</h2>
        <DocCodeCard
          title="controls.ts"
          text={`import { pipiu, setMuted, toggleMute, setVolume, stopAllSounds } from "pipiu"

// Global runtime helpers (work with both pipiu and pipiu/sounds/*)
setVolume(0.5)
setMuted(false)
const nowMuted = toggleMute()
stopAllSounds()

// Engine configuration & playback handle transport
pipiu.configure({ overlap: true, maxPolyphony: 4, spatial: true })
const result = await pipiu.play("achievement", { duration: 900 })
if (result.status === "started") {
  result.playback.pause()
  await result.playback.resume()
}`}
        />
      </section>
    </div>
  )
}
