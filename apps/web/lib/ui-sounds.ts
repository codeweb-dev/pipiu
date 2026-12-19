import type { SoundId } from "@pipiu/core"
import type { SpatialSource } from "./spatial"

export interface UiSoundProfile {
  volume: number
  distance: number
  intensity: number
}

/**
 * Verified acoustic profiles for all 24 `@pipiu/core` sound presets.
 * Hover stays noticeably quieter than click/tap for a subtle, ASMR-inspired feel.
 */
export const UI_SOUND_PROFILES: Record<SoundId, UiSoundProfile> = {
  // Interaction
  click: { volume: 0.46, distance: 0.18, intensity: 0.72 },
  tap: { volume: 0.46, distance: 0.18, intensity: 0.72 },
  hover: { volume: 0.24, distance: 0.26, intensity: 0.6 },
  pop: { volume: 0.54, distance: 0.18, intensity: 0.76 },
  // Feedback
  success: { volume: 0.7, distance: 0.18, intensity: 0.76 },
  error: { volume: 0.62, distance: 0.18, intensity: 0.74 },
  warning: { volume: 0.64, distance: 0.18, intensity: 0.76 },
  complete: { volume: 0.74, distance: 0.18, intensity: 0.78 },
  // Navigation
  open: { volume: 0.54, distance: 0.2, intensity: 0.76 },
  close: { volume: 0.5, distance: 0.2, intensity: 0.76 },
  back: { volume: 0.52, distance: 0.18, intensity: 0.78 },
  swipe: { volume: 0.58, distance: 0.18, intensity: 0.8 },
  // Controls
  "toggle-on": { volume: 0.52, distance: 0.18, intensity: 0.76 },
  "toggle-off": { volume: 0.48, distance: 0.18, intensity: 0.76 },
  select: { volume: 0.46, distance: 0.18, intensity: 0.74 },
  deselect: { volume: 0.42, distance: 0.2, intensity: 0.72 },
  // Delight
  sparkle: { volume: 0.68, distance: 0.18, intensity: 0.8 },
  bubble: { volume: 0.58, distance: 0.18, intensity: 0.76 },
  heart: { volume: 0.64, distance: 0.18, intensity: 0.78 },
  achievement: { volume: 0.76, distance: 0.18, intensity: 0.8 },
  // Communication
  notification: { volume: 0.66, distance: 0.2, intensity: 0.78 },
  send: { volume: 0.58, distance: 0.18, intensity: 0.76 },
  receive: { volume: 0.62, distance: 0.2, intensity: 0.78 },
  message: { volume: 0.6, distance: 0.18, intensity: 0.76 },
}

/**
 * Semantic mapping from interaction intent to verified `@pipiu/core` preset IDs.
 * Note: "forward" maps to `swipe`, "check"/"uncheck" map to `select`/`deselect`,
 * and "like" maps to `heart`.
 */
export const SEMANTIC_UI_SOUNDS = {
  hover: "hover",
  button: "click",
  touch: "tap",
  popoverOpen: "pop",
  dialogOpen: "pop",
  sectionOpen: "open",
  sectionClose: "close",
  dismiss: "close",
  previous: "back",
  forward: "swipe",
  switchOn: "toggle-on",
  switchOff: "toggle-off",
  check: "select",
  uncheck: "deselect",
  success: "success",
  error: "error",
  warning: "warning",
  complete: "complete",
  like: "heart",
  delight: "sparkle",
  playful: "bubble",
  milestone: "achievement",
  notification: "notification",
  send: "send",
  receive: "receive",
  conversation: "message",
} as const satisfies Record<string, SoundId>

export type SemanticUiSound = keyof typeof SEMANTIC_UI_SOUNDS

export const HOVER_COOLDOWN_MS = 165
export const SAME_TARGET_HOVER_COOLDOWN_MS = 380
export const POST_ACTION_HOVER_QUIET_MS = 240
export const SAME_CUE_COOLDOWN_MS = 45

const handledEvents = new WeakSet<Event>()
const lastHoverByTarget = new WeakMap<EventTarget, number>()
let lastHoverAt = 0
let lastActionAt = 0
let lastCueId: SoundId | undefined
let lastCueAt = 0

export function extractNativeEvent(source: unknown): Event | null {
  if (!source || typeof source !== "object") return null
  if ("nativeEvent" in source && source.nativeEvent instanceof Event) {
    return source.nativeEvent
  }
  if (typeof Event !== "undefined" && source instanceof Event) {
    return source
  }
  return null
}

/**
 * Marks a native event as handled so nested or overlapping listeners never
 * trigger duplicate sounds for the same gesture.
 */
export function claimInteractionEvent(source: unknown): boolean {
  const nativeEvent = extractNativeEvent(source)
  if (!nativeEvent) return true
  if (handledEvents.has(nativeEvent)) return false
  handledEvents.add(nativeEvent)
  return true
}

export function isTouchOnlyDevice(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false
  }
  const noHover = window.matchMedia("(hover: none)").matches
  const anyHover = window.matchMedia("(any-hover: hover)").matches
  return noHover && !anyHover
}

export function canPlayHoverForPointer(pointerType?: string): boolean {
  if (isTouchOnlyDevice()) return false
  if (pointerType && pointerType !== "mouse") return false
  return true
}

/**
 * Resolves `click` to `tap` when the originating gesture came from a touch pointer,
 * ensuring touch interactions never play both `tap` and `click`.
 */
export function resolveInteractionSound(id: SoundId, source?: unknown): SoundId {
  if (id !== "click") return id
  const nativeEvent = extractNativeEvent(source)
  if (nativeEvent && "pointerType" in nativeEvent) {
    const pointerType = (nativeEvent as PointerEvent).pointerType
    if (pointerType === "touch") return "tap"
  }
  return id
}

export function canTriggerCue(id: SoundId, now: number, force = false): boolean {
  if (!force && id === lastCueId && now - lastCueAt < SAME_CUE_COOLDOWN_MS) {
    return false
  }
  lastCueId = id
  lastCueAt = now
  if (id !== "hover") lastActionAt = now
  return true
}

export function markActionTimestamp(now = Date.now()) {
  lastActionAt = now
}

export function canTriggerHover(target: EventTarget, now: number): boolean {
  if (now - lastHoverAt < HOVER_COOLDOWN_MS) return false
  if (now - lastActionAt < POST_ACTION_HOVER_QUIET_MS) return false
  const targetLastAt = lastHoverByTarget.get(target)
  if (targetLastAt !== undefined && now - targetLastAt < SAME_TARGET_HOVER_COOLDOWN_MS) {
    return false
  }
  lastHoverAt = now
  lastHoverByTarget.set(target, now)
  return true
}

export function toSpatialSource(source: unknown): SpatialSource {
  if (!source) return undefined
  if (typeof Element !== "undefined" && source instanceof Element) return source
  if (typeof source === "object" && "nativeEvent" in source) {
    const wrapped = source as { nativeEvent?: unknown; currentTarget?: EventTarget | null }
    const native = wrapped.nativeEvent
    if (
      native &&
      typeof native === "object" &&
      "clientX" in native &&
      typeof (native as MouseEvent).clientX === "number" &&
      typeof (native as MouseEvent).clientY === "number"
    ) {
      const m = native as MouseEvent
      return {
        clientX: m.clientX,
        clientY: m.clientY,
        currentTarget: wrapped.currentTarget,
      }
    }
    return { currentTarget: wrapped.currentTarget }
  }
  return source as SpatialSource
}
