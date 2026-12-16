"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useLayoutEffect, useRef, useState } from "react"
import { Button, IconButton, actionClass, ArrowRight, RotateCcw } from "@pipiu/ui"
import { usePipiu } from "@pipiu/react"
import type { Preset, SoundOptions } from "pipiu"
import { usePlaygroundEdits } from "../hooks/playground-edits"
import { playgroundHref } from "../lib/sounds"
import { PlayButton, playbackText } from "./sound"
import { PlaygroundSettings } from "./playground-settings"
import { PlaygroundWaveform } from "./playground-waveform"
import { Frameworks } from "./frameworks"
import { WavDownload } from "./wav-download"

export function Playground({ sounds, fallback }: { sounds: readonly Preset[]; fallback: Preset }) {
  const params = useSearchParams()
  const router = useRouter()
  const { stop } = usePipiu()
  const id = params.get("sound")
  const selected = sounds.find((sound) => sound.id === id)
  const previous = useRef(id)
  useLayoutEffect(() => {
    if (previous.current !== id) stop()
    previous.current = id
  }, [id, stop])
  return (
    <PlaygroundView
      sounds={sounds}
      sound={selected ?? fallback}
      unknown={id !== null && !selected}
      choose={(sound) => {
        stop()
        router.replace(playgroundHref(sound), { scroll: false })
      }}
    />
  )
}

export function PlaygroundView({
  sounds,
  sound,
  unknown,
  choose,
}: {
  sounds: readonly Preset[]
  sound: Preset
  unknown?: boolean
  choose?: (id: Preset["id"]) => void
}) {
  return (
    <>
      <div className="between page-title">
        <h1 tabIndex={-1}>Playground</h1>
        <label className="row">
          Sound
          <select
            value={sound.id}
            disabled={!choose}
            onChange={(event) => {
              const next = sounds.find(({ id }) => id === event.currentTarget.value)
              if (next) choose?.(next.id)
            }}
          >
            {sounds.map(({ id, name }) => (
              <option value={id} key={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {unknown && (
        <p className="route-status" role="status">
          That sound isn’t in the library. Showing {sound.name}.
        </p>
      )}
      <Editor key={sound.id} sound={sound} ready={Boolean(choose)} />
      <Link className={actionClass("ghost", "return")} href={`/sounds/#${sound.id}`}>
        <ArrowRight aria-hidden="true" /> Back to sounds
      </Link>
    </>
  )
}

function Editor({ sound, ready }: { sound: Preset; ready: boolean }) {
  const { play, pause, resume, stop, preview, configuration } = usePipiu()
  const [edits, update] = usePlaygroundEdits(sound.id)
  const options = ready ? edits : {}
  const [original, setOriginal] = useState(false)
  const current = preview?.id === sound.id ? preview : undefined
  const state = current?.state
  const active =
    state === "starting" || state === "playing" || state === "paused" || state === "resuming"
  const showOriginal = original && active
  const duration = (showOriginal ? undefined : options.duration) ?? sound.defaults.duration
  const key = JSON.stringify(options)
  const previous = useRef(key)
  useLayoutEffect(() => {
    if (previous.current !== key) stop()
    previous.current = key
  }, [key, stop])

  function listen(toOriginal = false) {
    setOriginal(toOriginal)
    void play(sound.id, toOriginal ? {} : options).catch(console.error)
  }

  function change(next: SoundOptions) {
    stop()
    update(next)
  }

  return (
    <div className="split">
      <div>
        <section className="panel editor" aria-labelledby="preview">
          <div className="between">
            <h2 id="preview">Preview</h2>
            <span className="duration meta">
              {showOriginal && "Original · "}
              {duration} ms
            </span>
          </div>
          <p>{sound.description}</p>
          <div className="transport">
            <PlayButton
              sound={sound}
              preview={current}
              describedBy="editor-status"
              onPlay={() => listen()}
              disabled={!ready}
            />
            <PlaygroundWaveform
              id={sound.id}
              options={options}
              preview={current}
              duration={duration}
              original={showOriginal}
            />
            <IconButton
              aria-label="Replay from start"
              title="Replay from start"
              onClick={() => listen(showOriginal)}
              disabled={!ready}
            >
              <RotateCcw aria-hidden="true" />
            </IconButton>
          </div>
          <div className="row">
            <Button
              variant="secondary"
              disabled={state !== "paused" && !(state === "playing" && current?.canPause)}
              onClick={() => (state === "paused" ? void resume() : pause())}
            >
              {state === "paused" || state === "resuming" ? "Resume" : "Pause"}
            </Button>
            <Button variant="secondary" disabled={!active} onClick={stop}>
              Stop
            </Button>
            <Button variant="ghost" disabled={!ready} onClick={() => listen(true)}>
              Play original
            </Button>
          </div>
          <div className="status editor-status" id="editor-status" role="status">
            {playbackText(current, configuration.volume) || "Ready"}
          </div>
        </section>
        <PlaygroundSettings sound={sound} options={options} change={ready ? change : undefined} />
      </div>
      <section className="takeaway">
        <div className="between">
          <h2>Use {sound.name}</h2>
          <div className="row">
            <WavDownload sound={sound} options={options} disabled={!ready} />
          </div>
        </div>
        <Frameworks sound={sound.id} options={options} />
      </section>
    </div>
  )
}
