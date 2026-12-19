import { spatialFromScreen, type Configuration, type SpatialOptions } from "@pipiu/core"

const previewStorageKey = "pipiu-preview"
export const WEBSITE_DEFAULT_VOLUME = 1
const PREFERENCES_VERSION = 2

interface PreviewPreferences {
  muted?: boolean
  volume?: number
}

export function readPreviewPreferences(): PreviewPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(previewStorageKey) ?? "null")
    if (!saved || typeof saved !== "object") return {}
    return {
      ...(typeof saved.muted === "boolean" && { muted: saved.muted }),
      ...(saved.v === PREFERENCES_VERSION &&
        typeof saved.volume === "number" &&
        Number.isFinite(saved.volume) &&
        saved.volume >= 0 &&
        saved.volume <= 1 && { volume: saved.volume }),
    }
  } catch {
    return {}
  }
}

export function savePreviewPreferences(preferences: { muted: boolean; volume: number }) {
  try {
    localStorage.setItem(
      previewStorageKey,
      JSON.stringify({ v: PREFERENCES_VERSION, ...preferences }),
    )
  } catch {
    /* Listening preferences still apply for this visit. */
  }
}

export type SpatialSource =
  | Element
  | { clientX?: number; clientY?: number; currentTarget?: EventTarget | null }
  | null
  | undefined

export function spatialFromEvent(
  source?: SpatialSource,
  options?: Pick<SpatialOptions, "distance" | "intensity">,
): SpatialOptions {
  let clientX: number | undefined
  let clientY: number | undefined
  if (typeof Element !== "undefined" && source instanceof Element) {
    const rect = source.getBoundingClientRect()
    clientX = rect.left + rect.width / 2
    clientY = rect.top + rect.height / 2
  } else if (
    source &&
    typeof source === "object" &&
    "clientX" in source &&
    typeof source.clientX === "number" &&
    typeof source.clientY === "number" &&
    Number.isFinite(source.clientX) &&
    Number.isFinite(source.clientY) &&
    (source.clientX !== 0 || source.clientY !== 0)
  ) {
    clientX = source.clientX
    clientY = source.clientY
  } else if (
    source &&
    typeof source === "object" &&
    "currentTarget" in source &&
    typeof Element !== "undefined" &&
    source.currentTarget instanceof Element
  ) {
    const rect = source.currentTarget.getBoundingClientRect()
    clientX = rect.left + rect.width / 2
    clientY = rect.top + rect.height / 2
  } else if (typeof window !== "undefined") {
    clientX = window.innerWidth / 2
    clientY = window.innerHeight / 2
  } else {
    clientX = 0.5
    clientY = 0.5
  }
  return spatialFromScreen({ clientX, clientY }, options)
}

/**
 * Ensures explicit spatial coordinate objects respect global `spatial` and `spatialMode`
 * configuration instead of bypassing `spatial: false` or `spatialMode: "off"`.
 */
export function applySpatialConfig(
  spatial: boolean | SpatialOptions | undefined,
  config: Pick<Configuration, "spatial" | "spatialMode">,
): boolean | SpatialOptions | undefined {
  if (spatial === false) return false
  if (!config.spatial || config.spatialMode === "off") return false
  const effectiveMode = config.spatialMode ?? "hrtf"
  if (spatial === undefined || spatial === true) {
    return { mode: effectiveMode }
  }
  if (spatial.enabled === false || spatial.mode === "off") return false
  return {
    ...spatial,
    mode: spatial.mode ?? effectiveMode,
  }
}

export function resolveSpatialForConfig(
  source: SpatialSource,
  config: Pick<Configuration, "spatial" | "spatialMode">,
  options?: Pick<SpatialOptions, "distance" | "intensity">,
): boolean | SpatialOptions {
  if (!config.spatial || config.spatialMode === "off") return false
  return {
    ...spatialFromEvent(source, options),
    mode: config.spatialMode ?? "hrtf",
  }
}

export function formatHorizontal(x: number) {
  const pct = Math.round(Math.abs(x) * 100)
  if (pct < 2) return "Center"
  return `${x < 0 ? "L" : "R"} ${pct}%`
}

export function formatHorizontalLabel(x: number) {
  const pct = Math.round(Math.abs(x) * 100)
  if (pct < 2) return "Center"
  return `${pct}% ${x < 0 ? "left" : "right"}`
}

export function formatVertical(y: number) {
  const pct = Math.round(Math.abs(y) * 100)
  if (pct < 2) return "Center"
  return `${y > 0 ? "Up" : "Down"} ${pct}%`
}

export function formatVerticalLabel(y: number) {
  const pct = Math.round(Math.abs(y) * 100)
  if (pct < 2) return "Center"
  return `${pct}% ${y > 0 ? "up" : "down"}`
}

export function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`
}
