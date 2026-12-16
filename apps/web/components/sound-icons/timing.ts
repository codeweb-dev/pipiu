export const soundIconIds = [
  "click",
  "tap",
  "hover",
  "pop",
  "success",
  "error",
  "warning",
  "complete",
  "open",
  "close",
  "back",
  "swipe",
  "toggle-on",
  "toggle-off",
  "select",
  "deselect",
  "sparkle",
  "bubble",
  "heart",
  "achievement",
  "notification",
  "send",
  "receive",
  "message",
] as const

export type SoundIconId = (typeof soundIconIds)[number]

export interface IconTimingConfig {
  readonly minVisualMs: number
  readonly tailMs: number
}

export const iconTimings: Readonly<Record<SoundIconId, IconTimingConfig>> = {
  click: { minVisualMs: 240, tailMs: 135 },
  tap: { minVisualMs: 260, tailMs: 135 },
  hover: { minVisualMs: 230, tailMs: 130 },
  pop: { minVisualMs: 330, tailMs: 160 },
  success: { minVisualMs: 430, tailMs: 160 },
  error: { minVisualMs: 345, tailMs: 150 },
  warning: { minVisualMs: 390, tailMs: 170 },
  complete: { minVisualMs: 490, tailMs: 140 },
  open: { minVisualMs: 370, tailMs: 175 },
  close: { minVisualMs: 325, tailMs: 165 },
  back: { minVisualMs: 315, tailMs: 165 },
  swipe: { minVisualMs: 350, tailMs: 170 },
  "toggle-on": { minVisualMs: 285, tailMs: 150 },
  "toggle-off": { minVisualMs: 280, tailMs: 150 },
  select: { minVisualMs: 285, tailMs: 155 },
  deselect: { minVisualMs: 260, tailMs: 145 },
  sparkle: { minVisualMs: 470, tailMs: 150 },
  bubble: { minVisualMs: 370, tailMs: 185 },
  heart: { minVisualMs: 415, tailMs: 155 },
  achievement: { minVisualMs: 590, tailMs: 120 },
  notification: { minVisualMs: 470, tailMs: 185 },
  send: { minVisualMs: 380, tailMs: 185 },
  receive: { minVisualMs: 385, tailMs: 180 },
  message: { minVisualMs: 385, tailMs: 160 },
}

export const defaultSoundDurations: Readonly<Record<SoundIconId, number>> = {
  click: 55,
  tap: 75,
  hover: 42,
  pop: 105,
  success: 270,
  error: 195,
  warning: 220,
  complete: 350,
  open: 165,
  close: 140,
  back: 130,
  swipe: 155,
  "toggle-on": 95,
  "toggle-off": 90,
  select: 82,
  deselect: 75,
  sparkle: 320,
  bubble: 145,
  heart: 260,
  achievement: 470,
  notification: 285,
  send: 165,
  receive: 185,
  message: 225,
}

export function getSoundIconDuration(id: SoundIconId, audioDurationMs?: number): number {
  const cfg = iconTimings[id]
  const baseAudio = audioDurationMs ?? defaultSoundDurations[id]
  return Math.max(cfg.minVisualMs, Math.round(baseAudio + cfg.tailMs))
}
