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
  click: { minVisualMs: 260, tailMs: 140 },
  tap: { minVisualMs: 280, tailMs: 140 },
  hover: { minVisualMs: 250, tailMs: 140 },
  pop: { minVisualMs: 340, tailMs: 160 },
  success: { minVisualMs: 420, tailMs: 160 },
  error: { minVisualMs: 340, tailMs: 150 },
  warning: { minVisualMs: 380, tailMs: 170 },
  complete: { minVisualMs: 480, tailMs: 140 },
  open: { minVisualMs: 360, tailMs: 175 },
  close: { minVisualMs: 320, tailMs: 165 },
  back: { minVisualMs: 310, tailMs: 165 },
  swipe: { minVisualMs: 340, tailMs: 170 },
  "toggle-on": { minVisualMs: 300, tailMs: 155 },
  "toggle-off": { minVisualMs: 290, tailMs: 155 },
  select: { minVisualMs: 300, tailMs: 160 },
  deselect: { minVisualMs: 270, tailMs: 150 },
  sparkle: { minVisualMs: 460, tailMs: 150 },
  bubble: { minVisualMs: 380, tailMs: 185 },
  heart: { minVisualMs: 400, tailMs: 155 },
  achievement: { minVisualMs: 580, tailMs: 120 },
  notification: { minVisualMs: 460, tailMs: 185 },
  send: { minVisualMs: 380, tailMs: 185 },
  receive: { minVisualMs: 380, tailMs: 180 },
  message: { minVisualMs: 380, tailMs: 160 },
}

export const defaultSoundDurations: Readonly<Record<SoundIconId, number>> = {
  click: 65,
  tap: 85,
  hover: 50,
  pop: 110,
  success: 260,
  error: 190,
  warning: 210,
  complete: 340,
  open: 155,
  close: 135,
  back: 125,
  swipe: 145,
  "toggle-on": 105,
  "toggle-off": 100,
  select: 90,
  deselect: 80,
  sparkle: 310,
  bubble: 150,
  heart: 245,
  achievement: 460,
  notification: 275,
  send: 165,
  receive: 180,
  message: 220,
}

export function getSoundIconDuration(id: SoundIconId, audioDurationMs?: number): number {
  const cfg = iconTimings[id]
  const baseAudio = audioDurationMs ?? defaultSoundDurations[id]
  return Math.max(cfg.minVisualMs, Math.round(baseAudio + cfg.tailMs))
}
