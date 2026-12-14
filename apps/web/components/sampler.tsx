"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { usePipiu } from "@pipiu/react"
import { Button, CodePanel, actionClass, ArrowRight, Play, SlidersHorizontal } from "@pipiu/ui"
import type { Preset } from "pipiu"
import { buttonCode, playgroundHref } from "../lib/sounds"
import { CategoryIcon, playbackText, playLabel, Waveform } from "./sound"

export function HeroBird() {
  const { preview } = usePipiu()
  return (
    <div className="illustration" aria-hidden="true">
      <div className="signal">
        <Waveform id="bubble" />
      </div>
      <div className="bird" data-listening={preview?.state === "playing"}>
        <Image
          className="light-art"
          src="/mascot/happy.svg"
          width={240}
          height={220}
          alt=""
          loading="eager"
          unoptimized
        />
        <Image
          className="dark-art"
          src="/mascot/happy-dark.svg"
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
      <div className="signal">
        <Waveform id="bubble" />
      </div>
    </div>
  )
}

export function Sampler({ sounds }: { sounds: readonly Preset[] }) {
  const [selected, setSelected] = useState(sounds[0]!)
  const { play, preview, configuration } = usePipiu()
  return (
    <>
      <h2 id="sampler">Sound sampler</h2>
      <div className="pads" role="group" aria-labelledby="sampler">
        {sounds.map((sound) => {
          const current = preview?.id === sound.id ? preview : undefined
          return (
            <Button
              key={sound.id}
              aria-label={playLabel(sound.name, current)}
              aria-pressed={selected.id === sound.id}
              data-state={current?.state}
              onClick={() => {
                setSelected(sound)
                void play(sound.id).catch(console.error)
              }}
            >
              <span className="between">
                <span className="pad-icon">
                  <CategoryIcon category={sound.category} />
                </span>
                <Play aria-hidden="true" />
              </span>
              <Waveform id={sound.id} preview={current} duration={sound.defaults.duration} />
              <span>{sound.name}</span>
            </Button>
          )
        })}
      </div>
      <div className="between selection">
        <div className="row">
          <span>
            {selected.name} · {selected.defaults.duration} ms
          </span>
          <small role="status">
            {preview?.id === selected.id && playbackText(preview, configuration.volume)}
          </small>
        </div>
        <Link className={actionClass()} href={playgroundHref(selected.id)}>
          <SlidersHorizontal aria-hidden="true" /> Customize {selected.name}
        </Link>
      </div>
      <section className="integration" aria-labelledby="integration">
        <div>
          <h2 id="integration">Add it to a button</h2>
          <p>Choose a sound above to update the example. Play it when someone clicks the button.</p>
          <Link className={actionClass()} href="/docs/">
            Read the docs <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <CodePanel title="JavaScript" text={buttonCode(selected.id)} />
      </section>
    </>
  )
}
