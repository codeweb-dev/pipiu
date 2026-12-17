"use client"

import { memo, useEffect, useRef, useState } from "react"
import {
  Button,
  Check,
  Download,
  IconButton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@pipiu/ui"
import { encodeWav, type Preset, type SoundOptions } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { loadSoundBuffer } from "../lib/offline"

const defaults = Object.freeze({})

type Props = {
  sound: Preset
  options?: SoundOptions
  iconOnly?: boolean
  disabled?: boolean
}

export const WavDownload = memo(function WavDownload({
  sound,
  options = defaults,
  iconOnly = false,
  disabled = false,
}: Props) {
  const filename = `pipiu-${sound.id}.wav`
  const optionsKey = JSON.stringify([sound.id, options])
  const buttonRef = useRef<HTMLButtonElement>(null)
  const task = useRef<{
    key: string
    controller: AbortController
    url?: string
    pending?: boolean
  }>({ key: optionsKey, controller: new AbortController() })
  const [current, setResult] = useState<{ message: string; url?: string }>()
  const [downloaded, setDownloaded] = useState(false)
  const { playUi } = useUiSound()
  const busy = current?.message === "Preparing WAV…"

  useEffect(() => {
    if (!downloaded) return
    const timer = window.setTimeout(() => setDownloaded(false), 1800)
    return () => window.clearTimeout(timer)
  }, [downloaded])

  // Revoke any stale Blob URL or abort in-flight work when sound/options change, without remounting.
  useEffect(() => {
    const prev = task.current
    if (prev.key === optionsKey) return
    prev.controller.abort()
    if (prev.url) URL.revokeObjectURL(prev.url)
    task.current = { key: optionsKey, controller: new AbortController() }
    setResult((existing) => (existing ? undefined : existing))
    setDownloaded((existing) => (existing ? false : existing))
  }, [optionsKey])

  // Clean up on unmount.
  useEffect(() => {
    return () => {
      const active = task.current
      active.controller.abort()
      if (active.url) {
        URL.revokeObjectURL(active.url)
        active.url = undefined
      }
    }
  }, [])

  async function download() {
    const work = task.current
    if (work.pending) return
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
      setDownloaded(true)
      playUi("complete", buttonRef.current)
    } catch {
      if (!signal.aborted) {
        setResult({ message: "Couldn’t create the WAV. Try again." })
        playUi("error", buttonRef.current)
      }
    } finally {
      work.pending = false
    }
  }

  const icon = downloaded ? (
    <Check className="copied-icon size-4" aria-hidden="true" />
  ) : (
    <Download
      className="size-4 transition-transform duration-150 group-hover/wav:translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover/wav:translate-none"
      aria-hidden="true"
    />
  )

  return (
    <>
      {iconOnly ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <IconButton
              ref={buttonRef}
              size="sm"
              variant="ghost"
              className="group/wav"
              aria-label={`Download ${sound.name} WAV`}
              aria-busy={busy}
              disabled={disabled}
              onClick={() => void download()}
            >
              {icon}
            </IconButton>
          </TooltipTrigger>
          <TooltipContent>
            {downloaded ? "WAV downloaded" : "Download uncompressed 16-bit WAV audio"}
          </TooltipContent>
        </Tooltip>
      ) : (
        <Button
          ref={buttonRef}
          variant="default"
          size="md"
          className="group/wav"
          aria-busy={busy}
          disabled={disabled}
          onClick={() => void download()}
        >
          {icon}
          <span>{downloaded ? "WAV downloaded" : "Download WAV"}</span>
        </Button>
      )}
      <div className={current ? "result wav-result" : "sr-only"} role="status">
        {current?.message}
        {current?.url && (
          <>
            {" "}
            <a href={current.url} download={filename} className="underline underline-offset-4">
              Save WAV
            </a>
          </>
        )}
      </div>
    </>
  )
})
