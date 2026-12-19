"use client"

import { memo, useEffect, useRef, useState } from "react"
import type { Preview } from "@pipiu/react"
import { Button } from "@pipiu/ui"
import type { SoundId, SoundOptions } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { getCachedWaveformBars, loadSoundWaveformBars } from "../lib/offline"
import waveforms from "../lib/waveforms.json"
import { Waveform } from "./sound"

function displayPeak(peak: number) {
  return Math.min(100, Math.sqrt(peak) * 100)
}

const presetDisplayBarsCache = new Map<SoundId, readonly number[]>()
function getPresetDisplayBars(id: SoundId): readonly number[] {
  const cached = presetDisplayBarsCache.get(id)
  if (cached) return cached
  const { peak, bars } = waveforms[id]
  const computed = bars.map((bar) => displayPeak((bar * peak) / 100))
  presetDisplayBarsCache.set(id, computed)
  return computed
}

export const PlaygroundWaveform = memo(function PlaygroundWaveform({
  id,
  options,
  preview,
  duration,
  original,
}: {
  id: SoundId
  options: SoundOptions
  preview?: Preview
  duration: number
  original: boolean
}) {
  const key = JSON.stringify([id, options])
  const edited = Object.keys(options).length > 0
  const [result, setResult] = useState<{ key: string; bars?: readonly number[] }>()
  const [attempt, retry] = useState(0)
  const playheadRef = useRef<HTMLSpanElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const { playUi, onIconHover } = useUiSound()

  const cachedCustomBars =
    edited && !original ? getCachedWaveformBars(id, options, "amplitude") : undefined
  const bars =
    edited && !original
      ? (cachedCustomBars ?? (result?.key === key ? result.bars : undefined))
      : getPresetDisplayBars(id)
  const loading = edited && !original && !cachedCustomBars && result?.key !== key

  useEffect(() => {
    if (!edited) return
    if (getCachedWaveformBars(id, options, "amplitude")) return
    const controller = new AbortController()
    const { signal } = controller
    const timer = window.setTimeout(async () => {
      try {
        const computed = await loadSoundWaveformBars(id, options, "amplitude", signal)
        if (!signal.aborted) setResult({ key, bars: computed })
      } catch {
        if (!signal.aborted) setResult({ key })
      }
    }, 120)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [attempt, edited, id, key, options])

  // Drive playhead directly via composite-only transform inside rAF with zero React re-renders.
  const hasClock = Boolean(preview?.clock)
  useEffect(() => {
    const clock = preview?.clock
    if (!clock) return

    let frame = 0
    let lastAria = -1
    const syncPlayhead = () => {
      const percent = Math.min(100, Math.max(0, (clock.position / duration) * 100))
      if (playheadRef.current) {
        playheadRef.current.style.transform = `translate3d(${percent.toFixed(2)}%, 0, 0)`
      }
      const rounded = Math.round(percent)
      if (rounded !== lastAria && progressRef.current) {
        lastAria = rounded
        progressRef.current.setAttribute("aria-valuenow", String(rounded))
      }
      if (preview.state === "playing") {
        frame = window.requestAnimationFrame(syncPlayhead)
      }
    }

    frame = window.requestAnimationFrame(syncPlayhead)
    return () => window.cancelAnimationFrame(frame)
  }, [duration, preview])

  return (
    <div className="editor-wave">
      {bars && (
        <Waveform id={id} bars={bars} playheadRef={playheadRef} showPositionedPlayhead={hasClock} />
      )}
      <span className={bars ? "sr-only" : "wave-missing"} role="status">
        {loading ? "Rendering waveform…" : !bars ? "Waveform unavailable." : ""}
      </span>
      {!bars && !loading && (
        <Button
          variant="ghost"
          size="sm"
          onPointerEnter={onIconHover}
          onClick={(event) => {
            playUi("click", event)
            setResult(undefined)
            retry(attempt + 1)
          }}
        >
          Retry waveform
        </Button>
      )}
      {hasClock && (
        <span
          ref={progressRef}
          className="sr-only"
          role="progressbar"
          aria-label="Playback progress"
          aria-valuenow={0}
        />
      )}
    </div>
  )
})
