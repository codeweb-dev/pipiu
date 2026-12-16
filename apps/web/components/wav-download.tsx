"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { Button, Download } from "@pipiu/ui"
import { encodeWav, type Preset, type SoundOptions } from "pipiu"
import { loadSoundBuffer } from "../lib/offline"

const defaults = Object.freeze({})

type Props = {
  sound: Preset
  options?: SoundOptions
  iconOnly?: boolean
  disabled?: boolean
}

export function WavDownload(props: Props) {
  return <DownloadButton key={JSON.stringify([props.sound.id, props.options])} {...props} />
}

function DownloadButton({ sound, options = defaults, iconOnly = false, disabled = false }: Props) {
  const filename = `pipiu-${sound.id}.wav`
  const task = useRef<{ controller: AbortController; url?: string; pending?: boolean }>(null)
  const [current, setResult] = useState<{ message: string; url?: string }>()
  const busy = current?.message === "Preparing WAV…"

  useLayoutEffect(() => {
    const work: NonNullable<typeof task.current> = { controller: new AbortController() }
    task.current = work
    return () => {
      work.controller.abort()
      if (work.url) URL.revokeObjectURL(work.url)
    }
  }, [])

  async function download() {
    const work = task.current
    if (!work || work.pending) return
    const { signal } = work.controller
    work.pending = true
    try {
      if (!work.url) {
        setResult({ message: "Preparing WAV…" })
        const buffer = await loadSoundBuffer(sound.id, options, signal)
        signal.throwIfAborted()
        work.url = URL.createObjectURL(new Blob([encodeWav(buffer)], { type: "audio/wav" }))
      }
      const link = document.createElement("a")
      link.href = work.url
      link.download = filename
      document.body.append(link)
      try {
        link.click()
      } finally {
        link.remove()
      }
      setResult({ message: "WAV ready.", url: work.url })
    } catch {
      if (!signal.aborted) setResult({ message: "Couldn’t create the WAV. Try again." })
    } finally {
      work.pending = false
    }
  }

  return (
    <>
      <Button
        className={iconOnly ? "icon" : undefined}
        variant={iconOnly ? "ghost" : "primary"}
        aria-label={iconOnly ? `Download ${sound.name} WAV` : undefined}
        title={iconOnly ? "Download WAV" : undefined}
        aria-busy={busy}
        disabled={disabled}
        onClick={() => void download()}
      >
        <Download aria-hidden="true" />
        {!iconOnly && "Download WAV"}
      </Button>
      <div className={current ? "result wav-result" : "sr-only"} role="status">
        {current?.message}
        {current?.url && (
          <>
            {" "}
            <a href={current.url} download={filename}>
              Save WAV
            </a>
          </>
        )}
      </div>
    </>
  )
}
