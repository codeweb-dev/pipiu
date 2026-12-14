import type { Metadata } from "next"
import Link from "next/link"
import { CodeBlock, CodeCopy, actionClass, ArrowRight } from "@pipiu/ui"
import { Contents } from "../../components/contents"
import { Frameworks } from "../../components/frameworks"
import { playgroundHref } from "../../lib/sounds"

export const metadata: Metadata = { title: "Documentation" }

export default function Page() {
  return (
    <>
      <div className="page-title">
        <h1 tabIndex={-1}>Documentation</h1>
        <p>
          Use the current workspace API. Public installation and the full reference arrive in Phase
          10.
        </p>
      </div>
      <div className="guide">
        <Contents>
          <h2>Getting started</h2>
          <a href="#install">Installation</a>
          <a href="#quick">Quick start</a>
          <a href="#catalogue">Sound catalog</a>
          <h2>Reference</h2>
          <a href="#options">Configuration</a>
          <a href="#variants">Custom sounds and WAV</a>
          <a href="#results">Playback results</a>
          <a href="#access">Accessibility and browsers</a>
        </Contents>
        <div className="developer">
          <section id="install" tabIndex={-1} className="panel">
            <CodeCopy text="pnpm install --frozen-lockfile" label="Copy command">
              <h2>Installation</h2>
            </CodeCopy>
            <CodeBlock label="Installation command" text="pnpm install --frozen-lockfile" />
            <small>
              Run this from the cloned Pipiu workspace. The core and React packages are private
              workspace packages.
            </small>
          </section>
          <section id="quick" tabIndex={-1}>
            <h2>Quick start</h2>
            <p>
              Call play inside a user action. The JavaScript and TypeScript examples assume you
              already have a button element.
            </p>
            <Frameworks />
          </section>
          <section id="catalogue" tabIndex={-1}>
            <h2>Sound catalog</h2>
            <p>
              Use a lowercase ID such as <code>click</code>, <code>toggle-on</code> or{" "}
              <code>bubble</code>. Each sound card lets you copy the call with the correct ID.
            </p>
            <Link className={actionClass()} href="/sounds/">
              Explore all 24 sounds <ArrowRight aria-hidden="true" />
            </Link>
          </section>
          <section id="options" tabIndex={-1}>
            <h2>Configuration</h2>
            <p>
              Set listening preferences with <code>pipiu.configure()</code>. The defaults are 0.4
              volume, mute off and a four-voice limit when overlap is enabled. Overlap defaults to
              off.
            </p>
            <table>
              <caption>Options for a single play call</caption>
              <thead>
                <tr>
                  <th scope="col">Option</th>
                  <th scope="col">Value</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">volume</th>
                  <td>0–1 gain</td>
                </tr>
                <tr>
                  <th scope="row">pitch</th>
                  <td>0.5–2× the preset pitch</td>
                </tr>
                <tr>
                  <th scope="row">duration</th>
                  <td>40–1000 ms, including the tail</td>
                </tr>
                <tr>
                  <th scope="row">waveform</th>
                  <td>Sine or triangle for tonal layers</td>
                </tr>
                <tr>
                  <th scope="row">attack, decay, release</th>
                  <td>0–1000 ms each, scaled to fit each note</td>
                </tr>
                <tr>
                  <th scope="row">sustain</th>
                  <td>0–1 gain</td>
                </tr>
              </tbody>
            </table>
          </section>
          <section id="variants" tabIndex={-1}>
            <h2>Custom sounds and WAV</h2>
            <p>
              Open a preset in Playground to hear the original and adjust its settings. Copy the
              current settings or download a mono, 16-bit WAV at 44.1 kHz. The file uses sound
              volume and plays in other tools without Pipiu.
            </p>
            <Link className={actionClass()} href={playgroundHref("bubble")}>
              Customize Bubble <ArrowRight aria-hidden="true" />
            </Link>
          </section>
          <section id="results" tabIndex={-1}>
            <h2>Playback results</h2>
            <p>
              The play promise reports <code>started</code> when scheduled. The handle’s{" "}
              <code>finished</code> promise reports how playback ended. For <code>blocked</code>,
              offer a fresh Play gesture. For <code>unavailable</code>, keep visual feedback. The
              core validates IDs and options synchronously.
            </p>
          </section>
          <section id="access" tabIndex={-1}>
            <h2>Accessibility and browsers</h2>
            <p>
              Pair sounds with visible feedback, such as “Message sent”. Offer mute, keep buttons
              keyboard accessible and respect reduced motion. Create audio only after a deliberate
              action.
            </p>
          </section>
        </div>
      </div>
    </>
  )
}
