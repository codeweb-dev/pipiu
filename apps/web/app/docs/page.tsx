import type { Metadata } from "next"
import {
  ArrowRight,
  CodeBlock,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@pipiu/ui"
import { Contents, type DocGroup } from "../../components/contents"
import { Frameworks } from "../../components/frameworks"
import { SiteCopy } from "../../components/site-copy"
import { SoundLink } from "../../components/sound-link"
import { playgroundHref } from "../../lib/sounds"

export const metadata: Metadata = { title: "Documentation" }

const groups: readonly DocGroup[] = [
  {
    id: "start",
    label: "Getting started",
    icon: "start",
    items: [
      { id: "overview", label: "Overview" },
      { id: "install", label: "Installation" },
      { id: "quick", label: "Quick start" },
      { id: "catalogue", label: "Choose a sound" },
    ],
  },
  {
    id: "customize",
    label: "Customization",
    icon: "customize",
    items: [
      { id: "options", label: "Playback settings" },
      { id: "variants", label: "Edit and export" },
    ],
  },
  {
    id: "behavior",
    label: "Behavior",
    icon: "behavior",
    items: [
      { id: "results", label: "Playback results" },
      { id: "access", label: "Accessibility" },
    ],
  },
]

export default function Page() {
  return (
    <div className="docs-page mx-auto w-full max-w-[900px] px-5 sm:px-6">
      <div className="docs-layout">
        <Contents groups={groups} variant="sidebar" />

        <div className="developer docs-content min-w-0 max-w-[580px]">
          <section id="overview" tabIndex={-1}>
            <h1
              tabIndex={-1}
              className="font-sans text-[20px] leading-tight font-semibold tracking-[-0.02em] text-foreground"
            >
              Documentation
            </h1>
            <p className="mt-1.5 font-sans text-[14.5px] leading-[1.55] tracking-[-0.01em] text-secondary-text">
              Start with a button that plays Bubble, then swap in any of the 24 sounds.
            </p>
          </section>

          <Contents groups={groups} variant="rail" />

          <div className="mt-10 grid gap-10">
            <section id="install" tabIndex={-1} className="grid min-w-0 gap-2.5">
              <h2 className="font-sans text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                Installation
              </h2>
              <p className="font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
                Run this once in the Pipiu folder after you clone the project.
              </p>
              <div className="mt-1">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-sans text-[13.5px] font-medium text-foreground">pnpm</span>
                  <div className="docs-copy flex flex-col items-end gap-1">
                    <SiteCopy text="pnpm install --frozen-lockfile" label="Copy command" />
                  </div>
                </div>
                <CodeBlock
                  label="Installation command"
                  text="pnpm install --frozen-lockfile"
                  className="rounded-2xl border border-black/[0.06] bg-[#F6F6F7] px-5 py-4 text-[13.5px] leading-[1.65]"
                />
              </div>
            </section>

            <section id="quick" tabIndex={-1} className="grid min-w-0 gap-3">
              <h2 className="font-sans text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                Quick start
              </h2>
              <p className="font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
                Play the sound when someone clicks or taps. In JavaScript or TypeScript, give the
                button the ID <code>sound-button</code>.
              </p>
              <Frameworks variant="minimal" />
            </section>

            <section id="catalogue" tabIndex={-1} className="grid min-w-0 gap-3">
              <h2 className="font-sans text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                Choose a sound
              </h2>
              <p className="font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
                Pass a sound ID such as <code>click</code> or <code>toggle-on</code> to{" "}
                <code>pipiu.play()</code>. The copy button beside each sound gives you the full
                line.
              </p>
              <SoundLink
                cue="tap"
                className="group inline-flex w-fit items-center gap-1.5 font-sans text-[14px] font-medium tracking-[-0.01em] text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                href="/sounds/"
              >
                Explore all 24 sounds{" "}
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </SoundLink>
            </section>

            <section id="options" tabIndex={-1} className="grid min-w-0 gap-3">
              <h2 className="font-sans text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                Playback settings
              </h2>
              <p className="font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
                Pipiu starts at 40% volume. Each new sound replaces the last. Use{" "}
                <code>pipiu.configure()</code> to change the volume or let sounds overlap. The
                default limit is four at once.
              </p>
              <Table>
                <TableCaption className="sr-only">Settings for one sound</TableCaption>
                <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
                  <TableRow className="border-black/[0.06] hover:bg-transparent">
                    <TableHead
                      scope="col"
                      className="pl-0 text-[13px] font-medium text-muted-foreground"
                    >
                      Option
                    </TableHead>
                    <TableHead
                      scope="col"
                      className="text-[13px] font-medium text-muted-foreground"
                    >
                      Value
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="border-black/[0.06] hover:bg-transparent">
                    <th
                      scope="row"
                      className="py-3 pr-3 pl-0 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                    >
                      volume
                    </th>
                    <TableCell className="text-[13.5px]">0–1 gain</TableCell>
                  </TableRow>
                  <TableRow className="border-black/[0.06] hover:bg-transparent">
                    <th
                      scope="row"
                      className="py-3 pr-3 pl-0 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                    >
                      pitch
                    </th>
                    <TableCell className="text-[13.5px]">0.5–2× the preset pitch</TableCell>
                  </TableRow>
                  <TableRow className="border-black/[0.06] hover:bg-transparent">
                    <th
                      scope="row"
                      className="py-3 pr-3 pl-0 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                    >
                      duration
                    </th>
                    <TableCell className="text-[13.5px]">40–1000 ms, including the tail</TableCell>
                  </TableRow>
                  <TableRow className="border-black/[0.06] hover:bg-transparent">
                    <th
                      scope="row"
                      className="py-3 pr-3 pl-0 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                    >
                      waveform
                    </th>
                    <TableCell className="text-[13.5px]">
                      Sine or triangle for tonal layers
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-black/[0.06] hover:bg-transparent">
                    <th
                      scope="row"
                      className="py-3 pr-3 pl-0 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                    >
                      attack, decay, release
                    </th>
                    <TableCell className="text-[13.5px]">
                      0–1000 ms each, scaled to fit each note
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-black/[0.06] hover:bg-transparent">
                    <th
                      scope="row"
                      className="py-3 pr-3 pl-0 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                    >
                      sustain
                    </th>
                    <TableCell className="text-[13.5px]">0–1 gain</TableCell>
                  </TableRow>
                  <TableRow className="border-black/[0.06] hover:bg-transparent">
                    <th
                      scope="row"
                      className="py-3 pr-3 pl-0 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                    >
                      spatial
                    </th>
                    <TableCell className="text-[13.5px]">
                      Enabled by default. Pass <code>{`{ x, y, distance, intensity }`}</code> or{" "}
                      <code>false</code>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </section>

            <section id="variants" tabIndex={-1} className="grid min-w-0 gap-3">
              <h2 className="font-sans text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                Edit and export
              </h2>
              <p className="font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
                Try a lower pitch, a shorter note, or spatial positioning in Playground. Compare
                with the original, then copy your code or save a 44.1 kHz, 16-bit stereo WAV (or
                mono when <code>spatial</code> is set to <code>false</code>). You can mute previews
                without changing the file.
              </p>
              <SoundLink
                cue="tap"
                className="group inline-flex w-fit items-center gap-1.5 font-sans text-[14px] font-medium tracking-[-0.01em] text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                href={playgroundHref("bubble")}
              >
                Customize Bubble{" "}
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </SoundLink>
            </section>

            <section id="results" tabIndex={-1} className="grid min-w-0 gap-3">
              <h2 className="font-sans text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                Playback results
              </h2>
              <p className="font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
                If the status is <code>started</code>, await <code>playback.finished</code> to see
                how playback ended. If the browser reports <code>blocked</code>, let the user try
                again. If audio is <code>unavailable</code>, keep visual feedback visible. Invalid
                IDs and options throw synchronously.
              </p>
            </section>

            <section id="access" tabIndex={-1} className="grid min-w-0 gap-3">
              <h2 className="font-sans text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                Accessibility
              </h2>
              <p className="font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
                Pair a chime with a visible “Message sent” confirmation. Let people mute sounds, use
                the keyboard and turn off motion. Only play audio after someone interacts.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
