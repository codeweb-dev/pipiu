import { catalog, type SoundId } from "pipiu"

type IconTimingConfig = {
  minVisualMs: number
  tailMs: number
}

const iconTimings: Record<SoundId, IconTimingConfig> = {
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

const defaultDurations = Object.fromEntries(
  catalog.map((sound) => [sound.id, sound.defaults.duration]),
) as Record<SoundId, number>

export function getSoundIconDuration(id: SoundId, audioDurationMs?: number): number {
  const cfg = iconTimings[id]
  const baseAudio = audioDurationMs ?? defaultDurations[id]
  return Math.max(cfg.minVisualMs, Math.round(baseAudio + cfg.tailMs))
}
