"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  Button,
  Check,
  Download,
  IconButton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@pipiu/ui"
import { encodeWav, type Preset, type SoundOptions } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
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
  const buttonRef = useRef<HTMLButtonElement>(null)
  const task = useRef<{ controller: AbortController; url?: string; pending?: boolean }>(null)
  const [current, setResult] = useState<{ message: string; url?: string }>()
  const [downloaded, setDownloaded] = useState(false)
  const { playUi, onIconHover } = useUiSound()
  const busy = current?.message === "Preparing WAV…"

  useEffect(() => {
    if (!downloaded) return
    const timer = window.setTimeout(() => setDownloaded(false), 1800)
    return () => window.clearTimeout(timer)
  }, [downloaded])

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
              size="icon-sm"
              variant="ghost"
              className="group/wav text-muted-foreground hover:text-foreground"
              aria-label={`Download ${sound.name} WAV`}
              aria-busy={busy}
              disabled={disabled}
              onPointerEnter={onIconHover}
              onClick={() => void download()}
            >
              {icon}
            </IconButton>
          </TooltipTrigger>
          <TooltipContent>{downloaded ? "Downloaded" : "Download WAV"}</TooltipContent>
        </Tooltip>
      ) : (
        <Button
          ref={buttonRef}
          variant="default"
          className="group/wav h-9 rounded-full px-4 text-[13.5px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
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
}
