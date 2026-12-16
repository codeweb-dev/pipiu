import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  CodeBlock,
  CodeCopy,
  CodeFrame,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  buttonVariants,
  cn,
} from "@pipiu/ui"
import { Contents } from "../../components/contents"
import { Frameworks } from "../../components/frameworks"
import { Mascot } from "../../components/mascot"
import { playgroundHref } from "../../lib/sounds"

export const metadata: Metadata = { title: "Documentation" }

export default function Page() {
  return (
    <div className="guide">
      <Contents>
        <h2>Getting started</h2>
        <a href="#install">Installation</a>
        <a href="#quick">Quick start</a>
        <a href="#catalogue">Choose a sound</a>
        <h2>Reference</h2>
        <a href="#options">Playback settings</a>
        <a href="#variants">Edit and export</a>
        <a href="#results">Playback results</a>
        <a href="#access">Accessibility</a>
      </Contents>
      <div className="developer">
        <div className="page-title docs-title mb-0 flex items-center justify-between gap-4">
          <div>
            <h1 tabIndex={-1}>Documentation</h1>
            <p className="mt-2 text-secondary-text">
              Start with a button that plays Bubble. Then swap in any of the 24 sounds.
            </p>
          </div>
          <Mascot size="compact" className="page-mascot" />
        </div>

        <section id="install" tabIndex={-1}>
          <CodeFrame
            header={
              <CodeCopy text="pnpm install --frozen-lockfile" label="Copy command">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Installation
                </h2>
              </CodeCopy>
            }
          >
            <CodeBlock label="Installation command" text="pnpm install --frozen-lockfile" />
          </CodeFrame>
          <small className="text-xs text-muted-foreground">
            Run this once in the Pipiu folder after you clone the project.
          </small>
        </section>

        <section id="quick" tabIndex={-1}>
          <h2>Quick start</h2>
          <p>
            Play the sound when someone clicks or taps. In JavaScript or TypeScript, give the button
            the ID <code>sound-button</code>.
          </p>
          <Frameworks />
        </section>

        <section id="catalogue" tabIndex={-1}>
          <h2>Choose a sound</h2>
          <p>
            Pass a sound ID such as <code>click</code> or <code>toggle-on</code> to{" "}
            <code>pipiu.play()</code>. The copy button beside each sound gives you the full line.
          </p>
          <Link
            className={cn(buttonVariants({ variant: "outline" }), "group w-fit")}
            href="/sounds/"
          >
            Explore all 24 sounds{" "}
            <ArrowRight
              className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </Link>
        </section>

        <section id="options" tabIndex={-1}>
          <h2>Playback settings</h2>
          <p>
            Pipiu starts at 40% volume. Each new sound replaces the last. Use{" "}
            <code>pipiu.configure()</code> to change the volume or let sounds overlap. The default
            limit is four at once.
          </p>
          <Table>
            <TableCaption>Settings for one sound</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Option</TableHead>
                <TableHead scope="col">Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <th
                  scope="row"
                  className="p-3 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                >
                  volume
                </th>
                <TableCell>0–1 gain</TableCell>
              </TableRow>
              <TableRow>
                <th
                  scope="row"
                  className="p-3 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                >
                  pitch
                </th>
                <TableCell>0.5–2× the preset pitch</TableCell>
              </TableRow>
              <TableRow>
                <th
                  scope="row"
                  className="p-3 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                >
                  duration
                </th>
                <TableCell>40–1000 ms, including the tail</TableCell>
              </TableRow>
              <TableRow>
                <th
                  scope="row"
                  className="p-3 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                >
                  waveform
                </th>
                <TableCell>Sine or triangle for tonal layers</TableCell>
              </TableRow>
              <TableRow>
                <th
                  scope="row"
                  className="p-3 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                >
                  attack, decay, release
                </th>
                <TableCell>0–1000 ms each, scaled to fit each note</TableCell>
              </TableRow>
              <TableRow>
                <th
                  scope="row"
                  className="p-3 text-left align-middle font-mono text-[13px] font-normal text-foreground"
                >
                  sustain
                </th>
                <TableCell>0–1 gain</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </section>

        <section id="variants" tabIndex={-1}>
          <h2>Edit and export</h2>
          <p>
            Try a lower pitch or a shorter note in Playground. Compare it with the original, then
            copy your code or save a 44.1 kHz, 16-bit mono WAV. You can mute previews without
            changing the file.
          </p>
          <Link
            className={cn(buttonVariants({ variant: "outline" }), "group w-fit")}
            href={playgroundHref("bubble")}
          >
            Customize Bubble{" "}
            <ArrowRight
              className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </Link>
        </section>

        <section id="results" tabIndex={-1}>
          <h2>Playback results</h2>
          <p>
            If the status is <code>started</code>, await <code>playback.finished</code> to see how
            playback ended. If the browser reports <code>blocked</code>, let the user try again. If
            audio is <code>unavailable</code>, keep visual feedback visible. Invalid IDs and options
            throw synchronously.
          </p>
        </section>

        <section id="access" tabIndex={-1}>
          <h2>Accessibility</h2>
          <p>
            Pair a chime with a visible “Message sent” confirmation. Let people mute sounds, use the
            keyboard and turn off motion. Only play audio after someone interacts.
          </p>
        </section>
      </div>
    </div>
  )
}
