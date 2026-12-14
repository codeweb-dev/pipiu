import type { Output } from "./output"
import { render, seconds, type Recipe } from "./schedule"
import type { Failure } from "./context"

export type Completion =
  "ended" | "stopped" | "replaced" | "muted" | "interrupted" | "disposed" | "failed"
export type PlaybackState = "playing" | "paused" | "resuming" | Completion
export interface Playback {
  readonly state: PlaybackState
  /** Elapsed milliseconds on the audio clock. */
  readonly position: number
  readonly finished: Promise<Completion>
  stop(): void
  replay(): Promise<PlayResult>
  pause(): PlaybackState | "unavailable"
  resume(): Promise<PlaybackState>
}
export type PlayResult =
  { status: "started"; playback: Playback } | { status: Failure | "muted" | "cancelled" }

export function startPlayback(
  output: Output,
  recipe: Recipe,
  replay: Playback["replay"],
  remove: () => void,
) {
  let state: PlaybackState = "playing"
  let offset = 0
  let settle: (reason: Completion) => void
  const finished = new Promise<Completion>((resolve) => {
    settle = resolve
  })
  const duration = seconds(recipe.config.duration)
  const ended = () => finish("ended")
  let live: ReturnType<Output["start"]> | undefined = output.start(recipe, ended)
  let device: Output | undefined = output
  let buffer: AudioBuffer | undefined
  function position() {
    return Math.min(duration, live?.position() ?? offset)
  }
  function finish(reason: Completion) {
    if (!device) return
    offset = reason === "ended" ? duration : position()
    if (reason !== "ended") live?.stop()
    live = undefined
    buffer = undefined
    device = undefined
    state = reason
    remove()
    settle(reason)
  }
  const playback: Playback = {
    get state() {
      return state
    },
    get position() {
      return position() * 1000
    },
    finished,
    replay,
    stop: () => finish("stopped"),
    pause() {
      if (!live) return state
      if (typeof OfflineAudioContext !== "function") return "unavailable"
      offset = position()
      if (offset >= duration) {
        live.stop()
        finish("ended")
        return state
      }
      live.stop()
      live = undefined
      state = "paused"
      return state
    },
    async resume() {
      if (!device || state !== "paused") return state
      state = "resuming"
      try {
        const data = buffer ?? (await render(recipe, device.ctx.sampleRate))
        if (!device) return state
        if (device.ctx.state !== "running") finish("interrupted")
        else {
          buffer = data
          live = device.start(recipe, ended, buffer, offset)
          state = "playing"
        }
      } catch {
        finish("failed")
      }
      return state
    },
  }
  return { playback, finish }
}
