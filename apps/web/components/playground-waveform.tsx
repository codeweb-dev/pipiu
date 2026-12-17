"use client"

import { useEffect, useState } from "react"
import type { Preview } from "@pipiu/react"
import { Button } from "@pipiu/ui"
import type { SoundId, SoundOptions } from "@pipiu/core"
import { Waveform } from "./sound"
import { loadSoundBuffer } from "../lib/offline"
import waveforms from "../lib/waveforms.json"

function displayPeak(peak: number) {
  return Math.min(100, Math.sqrt(peak) * 100)
}

export function PlaygroundWaveform({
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
  const [result, setResult] = useState<{ key: string; bars?: number[] }>()
  const [position, setPosition] = useState<{ request: number; percent: number }>()
  const [attempt, retry] = useState(0)
  const { peak, bars: presetBars } = waveforms[id]
  const bars =
    edited && !original
      ? result?.key === key
        ? result.bars
        : undefined
      : presetBars.map((bar) => displayPeak((bar * peak) / 100))
  const loading = edited && !original && result?.key !== key

  useEffect(() => {
    if (!edited) return
    const controller = new AbortController()
    const { signal } = controller
    const timer = window.setTimeout(async () => {
      try {
        const buffer = await loadSoundBuffer(id, options, signal)
        if (signal.aborted) return
        const peaks = Array<number>(40).fill(0)
        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
          const samples = buffer.getChannelData(channel)
          for (let i = 0; i < samples.length; i++) {
            const bin = Math.floor((i * peaks.length) / samples.length)
            peaks[bin] = Math.max(peaks[bin]!, Math.abs(samples[i]!))
          }
        }
        setResult({ key, bars: peaks.map(displayPeak) })
      } catch {
        if (!signal.aborted) setResult({ key })
      }
    }, 120)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [attempt, edited, id, key, options])

  useEffect(() => {
    const clock = preview?.clock
    if (!clock) return
    let frame = requestAnimationFrame(function tick() {
      setPosition({
        request: preview.request,
        percent: Math.min(100, (clock.position / duration) * 100),
      })
      if (preview.state === "playing") frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [duration, preview])

  const progress = preview?.clock
    ? position && position.request === preview.request
      ? position.percent
      : 0
    : undefined

  return (
    <div className="editor-wave">
      {bars && <Waveform id={id} bars={bars} position={progress} />}
      <span className={bars ? "sr-only" : "wave-missing"} role="status">
        {loading ? "Rendering waveform…" : !bars ? "Waveform unavailable." : ""}
      </span>
      {!bars && !loading && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setResult(undefined)
            retry(attempt + 1)
          }}
        >
          Retry waveform
        </Button>
      )}
      {progress !== undefined && (
        <span
          className="sr-only"
          role="progressbar"
          aria-label="Playback progress"
          aria-valuenow={Math.round(progress)}
        />
      )}
    </div>
  )
}
