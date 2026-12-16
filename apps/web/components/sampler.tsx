"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Button,
  CodeCopy,
  CodeBlock,
  actionClass,
  ArrowRight,
  Play,
  SlidersHorizontal,
} from "@pipiu/ui"
import { WavDownload } from "./wav-download"
import type { Preset } from "pipiu"
import { buttonCode, playgroundHref } from "../lib/sounds"
import { SoundIcon, playbackText, playLabel } from "./sound"

const pitches = [
  ["Lower", 0.75],
  ["Original", 1],
  ["Higher", 1.25],
] as const

function HeroBird() {
  const { preview } = usePipiu()
  return (
    <div className="illustration" aria-hidden="true">
      <div className="bird" data-listening={preview?.state === "playing"}>
        <Image
          className="happy-art"
          src="/mascot/happy.svg"
          width={240}
          height={220}
          alt=""
          loading="eager"
          unoptimized
        />
        <Image
          className="listening-art"
          src="/mascot/listening.svg"
          width={240}
          height={220}
          alt=""
          loading="eager"
          unoptimized
        />
      </div>
    </div>
  )
}

export function Sampler({ sounds }: { sounds: readonly Preset[] }) {
  const [selection, select] = useState<Preset>()
  const [pitch, setPitch] = useState(1)
  const { play, preview, configuration } = usePipiu()
  const selected = selection ?? sounds.find(({ id }) => id === "bubble")!
  const code = buttonCode(selected.id, pitch)
  const status = preview?.id === selected.id ? playbackText(preview, configuration.volume) : ""

  function listen(sound: Preset, value = 1) {
    select(sound)
    setPitch(value)
    void play(sound.id, { pitch: value }).catch(console.error)
  }

  return (
    <>
      <div className="sampler">
        <div className="pads" role="group" aria-label="Sound sampler" aria-describedby="hint">
          {sounds.map((sound) => {
            const current = preview?.id === sound.id ? preview : undefined
            return (
              <Button
                key={sound.id}
                aria-label={playLabel(sound.name, current)}
                aria-pressed={selection?.id === sound.id}
                data-state={current?.state}
                title={sound.description}
                onClick={() => listen(sound)}
              >
                <SoundIcon key={current?.request} id={sound.id} />
                <span>{sound.name}</span>
              </Button>
            )
          })}
        </div>
        <div className="selection" id="hint">
          {selection ? (
            <span>
              {selected.name} · {selected.defaults.duration} ms
            </span>
          ) : (
            "Click any sound to hear it."
          )}
          <span role="status">{status}</span>
        </div>
      </div>
      <div className="intro">
        <HeroBird />
        <div>
          <h1 tabIndex={-1}>
            Little sounds. <span>Big feelings.</span>
          </h1>
          <p>
            Pipiu is a collection of 24 sounds for your app. Give a switch a soft click or a message
            a little chime.
          </p>
          <p>Tune it, then copy the code or download a WAV.</p>
          <div className="row">
            <Link className={actionClass("primary", "cta")} href="/sounds/">
              Browse sounds <ArrowRight aria-hidden="true" />
            </Link>
            <Link className={actionClass("secondary", "cta")} href={playgroundHref(selected.id)}>
              <SlidersHorizontal aria-hidden="true" /> Playground
            </Link>
          </div>
        </div>
      </div>
      <div className="integration">
        <section className="panel">
          <h2>Change the pitch of {selected.name}</h2>
          <div className="row pitches" role="group" aria-label="Preview pitch">
            {pitches.map(([label, value]) => {
              return (
                <Button
                  key={label}
                  aria-pressed={pitch === value}
                  onClick={() => listen(selected, value)}
                >
                  <Play aria-hidden="true" />
                  {label}
                </Button>
              )
            })}
          </div>
          <small>
            {selected.description}
            {status && " · " + status}
          </small>
          <div className="row">
            <WavDownload sound={selected} options={pitch === 1 ? {} : { pitch }} />
          </div>
        </section>
        <section className="panel">
          <CodeCopy key={code} text={code} iconOnly>
            <h2>Play it on click</h2>
          </CodeCopy>
          <CodeBlock label="JavaScript button example" text={code} />
          <Link className={actionClass()} href="/docs/#quick">
            Read the docs <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  )
}
