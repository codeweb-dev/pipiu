import type { PlayResult } from "./engine/playback"
import { sharedRuntime } from "./engine/runtime"
import type { SoundOptions } from "./engine/settings"
import { spatialFromScreen, type SpatialOptions } from "./engine/spatial"
import { resolve, type SoundId } from "./presets/registry"
import type { SoundModule } from "./sounds/define"

export type SpatialInteractionSource = Event | Element | null | undefined

export interface AttachSoundOptions {
  event?: string
  options?: SoundOptions
  spatialFromEvent?: boolean
  passive?: boolean
  engine?: {
    play: (id: SoundId, options?: SoundOptions) => Promise<PlayResult>
  }
  onPlay?: (result: PlayResult, event: Event) => void
  onError?: (error: unknown, event: Event) => void
}

export interface BindSoundsOptions {
  events?: readonly string[]
  attribute?: string
  spatialFromEvent?: boolean
  engine?: {
    play: (id: SoundId, options?: SoundOptions) => Promise<PlayResult>
  }
  onPlay?: (result: PlayResult, element: Element, event: Event) => void
  onError?: (error: unknown, element: Element, event: Event) => void
}

function hasBoundingRect(value: unknown): value is Element {
  return (
    typeof value === "object" &&
    value !== null &&
    "getBoundingClientRect" in value &&
    typeof (value as Element).getBoundingClientRect === "function"
  )
}

export function spatialFromElement(
  element: Element,
  options?: Pick<SpatialOptions, "distance" | "intensity">,
): SpatialOptions {
  const rect = element.getBoundingClientRect()
  return spatialFromScreen(
    {
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2,
    },
    options,
  )
}

export function spatialFromInteraction(
  source?: SpatialInteractionSource,
  options?: Pick<SpatialOptions, "distance" | "intensity">,
): SpatialOptions | undefined {
  if (!source) return undefined
  if (hasBoundingRect(source)) return spatialFromElement(source, options)
  if (
    "clientX" in source &&
    "clientY" in source &&
    typeof source.clientX === "number" &&
    typeof source.clientY === "number" &&
    (source.clientX !== 0 || source.clientY !== 0)
  ) {
    return spatialFromScreen({ clientX: source.clientX, clientY: source.clientY }, options)
  }
  if ("currentTarget" in source && hasBoundingRect(source.currentTarget)) {
    return spatialFromElement(source.currentTarget, options)
  }
  if ("target" in source && hasBoundingRect(source.target)) {
    return spatialFromElement(source.target, options)
  }
  return undefined
}

function mergeSpatialOptions(
  base: SoundOptions | undefined,
  event: Event,
  useSpatialFromEvent: boolean,
): SoundOptions {
  if (!useSpatialFromEvent || base?.spatial === false) return base ?? {}
  if (base?.spatial && typeof base.spatial === "object") {
    if (base.spatial.enabled === false || base.spatial.mode === "off") return base
    if (base.spatial.x !== undefined || base.spatial.y !== undefined) return base
  }
  const spatialBase =
    base?.spatial && typeof base.spatial === "object"
      ? { distance: base.spatial.distance, intensity: base.spatial.intensity }
      : undefined
  const coords = spatialFromInteraction(event, spatialBase)
  if (!coords) return base ?? {}
  return {
    ...base,
    spatial:
      base?.spatial && typeof base.spatial === "object" ? { ...coords, ...base.spatial } : coords,
  }
}

export function attachSound(
  target: EventTarget,
  sound: SoundId | SoundModule,
  config: AttachSoundOptions = {},
): () => void {
  const eventName = config.event ?? "click"
  const useSpatial = config.spatialFromEvent ?? true
  const listener = (event: Event) => {
    const merged = mergeSpatialOptions(config.options, event, useSpatial)
    try {
      const promise =
        typeof sound === "string"
          ? config.engine
            ? config.engine.play(sound, merged)
            : sharedRuntime.playResolved(resolve(sound, merged))
          : sound.play(merged)
      void promise.then(
        (result) => config.onPlay?.(result, event),
        (error) => config.onError?.(error, event),
      )
    } catch (error) {
      config.onError?.(error, event)
    }
  }
  target.addEventListener(eventName, listener, config.passive ? { passive: true } : undefined)
  return () => {
    target.removeEventListener(eventName, listener)
  }
}

function readNumberAttr(element: Element, name: string): number | undefined {
  const raw = element.getAttribute(name)
  if (raw === null || raw.trim() === "") return undefined
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : undefined
}

export function bindSounds(
  root?: Document | Element | null,
  config: BindSoundsOptions = {},
): () => void {
  const container =
    root ?? (typeof globalThis.document !== "undefined" ? globalThis.document : undefined)
  if (!container) return () => {}

  const attribute = config.attribute ?? "data-pipiu-sound"
  const events = config.events ?? ["click"]
  const useSpatial = config.spatialFromEvent ?? true

  const listener = (event: Event) => {
    const target = event.target
    if (!hasBoundingRect(target) || typeof target.closest !== "function") return
    const element = target.closest(`[${attribute}]`)
    if (!element) return

    const id = element.getAttribute(attribute)?.trim() as SoundId | undefined
    if (!id) return

    const eventFilter = element.getAttribute("data-pipiu-event")?.trim()
    if (eventFilter) {
      const allowed = eventFilter.split(",").map((part) => part.trim())
      if (!allowed.includes(event.type)) return
    } else if (event.type !== "click") {
      return
    }

    const base: SoundOptions = {}
    const pitch = readNumberAttr(element, "data-pipiu-pitch")
    const volume = readNumberAttr(element, "data-pipiu-volume")
    const duration = readNumberAttr(element, "data-pipiu-duration")
    const delay = readNumberAttr(element, "data-pipiu-delay")
    const spatialAttr = element.getAttribute("data-pipiu-spatial")

    if (pitch !== undefined) base.pitch = pitch
    if (volume !== undefined) base.volume = volume
    if (duration !== undefined) base.duration = duration
    if (delay !== undefined) base.delay = delay
    if (spatialAttr === "false") base.spatial = false
    else if (spatialAttr === "hrtf" || spatialAttr === "stereo" || spatialAttr === "off") {
      base.spatial = { mode: spatialAttr }
    }

    const merged = mergeSpatialOptions(base, event, useSpatial)
    try {
      const promise = config.engine
        ? config.engine.play(id, merged)
        : sharedRuntime.playResolved(resolve(id, merged))
      void promise.then(
        (result) => config.onPlay?.(result, element, event),
        (error) => config.onError?.(error, element, event),
      )
    } catch (error) {
      config.onError?.(error, element, event)
    }
  }

  for (const eventName of events) {
    container.addEventListener(eventName, listener, { passive: true })
  }
  return () => {
    for (const eventName of events) {
      container.removeEventListener(eventName, listener)
    }
  }
}
