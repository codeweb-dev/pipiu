"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button, CodePanel, actionClass, ArrowRight, Download } from "@pipiu/ui"
import { usePipiu } from "@pipiu/react"
import type { Preset } from "pipiu"
import { playCode, playgroundHref } from "../lib/sounds"
import { Duration, PlayButton, Waveform, playbackText } from "./sound"

export function Playground({ sounds, fallback }: { sounds: readonly Preset[]; fallback: Preset }) {
  const params = useSearchParams()
  const router = useRouter()
  const { stop } = usePipiu()
  const id = params.get("sound")
  const selected = sounds.find((sound) => sound.id === id)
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
  const { play, preview, configuration } = usePipiu()
  const current = preview?.id === sound.id ? preview : undefined
  const { defaults } = sound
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
      <div className="split">
        <section className="panel" aria-labelledby="settings">
          <h2 id="settings">Customize {sound.name}</h2>
          <p>
            Sound editing, reset and pause/resume arrive in Phase 9. You can preview the preset now.
          </p>
          <dl className="defaults">
            <div className="between">
              <dt>Sound volume</dt>
              <dd>{defaults.volume}</dd>
            </div>
            <div className="between">
              <dt>Pitch</dt>
              <dd>{defaults.pitch}×</dd>
            </div>
            <div className="between">
              <dt>Duration</dt>
              <dd>{defaults.duration} ms</dd>
            </div>
          </dl>
          <small>Preview volume and mute only affect listening here.</small>
        </section>
        <section className="panel editor" aria-labelledby="preview">
          <div className="between">
            <h2 id="preview">Preview</h2>
            <Duration sound={sound} />
          </div>
          <div className="transport">
            <PlayButton
              sound={sound}
              preview={current}
              describedBy="editor-status"
              onPlay={() => {
                void play(sound.id).catch(console.error)
              }}
            />
            <Waveform id={sound.id} preview={current} duration={defaults.duration} />
          </div>
          <div className="status editor-status" id="editor-status" role="status">
            {playbackText(current, configuration.volume) || "Ready"}
          </div>
          <CodePanel title="Integration code" text={playCode(sound.id)} />
          <div className="row">
            <Button variant="outline" disabled>
              <Download aria-hidden="true" /> Download WAV
            </Button>
            <small>Available in Phase 9.</small>
          </div>
        </section>
      </div>
      <Link className={actionClass("ghost", "return")} href={`/sounds/#${sound.id}`}>
        Back to sounds <ArrowRight aria-hidden="true" />
      </Link>
    </>
  )
}
