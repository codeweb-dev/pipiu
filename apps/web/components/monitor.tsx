"use client"

import { useEffect, useId, useLayoutEffect, useRef, type CSSProperties } from "react"
import { usePathname } from "next/navigation"
import { usePipiu } from "@pipiu/react"
import { IconButton, Volume2, VolumeX } from "@pipiu/ui"

const storageKey = "pipiu-preview"

export function PreviewControls() {
  const {
    configure,
    configuration: { muted, volume },
    stop,
  } = usePipiu()
  const id = useId()
  const path = usePathname()
  const previous = useRef(path)
  useLayoutEffect(() => {
    if (previous.current === path) return
    previous.current = path
    stop()
    if (!window.location.hash)
      document
        .querySelector<HTMLElement>(path === "/" ? "main" : "main h1")
        ?.focus({ preventScroll: true })
  }, [path, stop])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null")
      if (!saved || typeof saved !== "object") return
      configure({
        ...(typeof saved.muted === "boolean" && { muted: saved.muted }),
        ...(typeof saved.volume === "number" &&
          saved.volume >= 0 &&
          saved.volume <= 1 && { volume: saved.volume }),
      })
    } catch {
      /* Malformed or unavailable storage leaves the core defaults in place. */
    }
  }, [configure])

  function update(nextMuted: boolean, nextVolume: number) {
    configure({ muted: nextMuted, volume: nextVolume })
    try {
      localStorage.setItem(storageKey, JSON.stringify({ muted: nextMuted, volume: nextVolume }))
    } catch {
      /* Listening preferences still apply for this visit. */
    }
  }

  const percent = Math.round(volume * 100)
  return (
    <>
      <IconButton
        className="mute"
        aria-label="Mute previews"
        aria-pressed={muted}
        title={muted ? "Unmute previews" : "Mute previews"}
        onClick={() => update(!muted, volume)}
      >
        {muted || volume === 0 ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
      </IconButton>
      <div className="monitor">
        <label className="sr-only" htmlFor={id}>
          Preview volume
        </label>
        <input
          type="range"
          id={id}
          title={"Preview volume " + percent + "%"}
          min={0}
          max={100}
          value={percent}
          style={{ "--range-value": `${percent}%` } as CSSProperties}
          aria-valuetext={muted ? `${percent}% (muted)` : `${percent}%`}
          onChange={(event) => update(muted, event.currentTarget.valueAsNumber / 100)}
        />
        <span aria-hidden="true">{percent}%</span>
      </div>
    </>
  )
}
