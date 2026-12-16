import { output, type Output } from "./output"

export type Failure = "unavailable" | "blocked" | "failed" | "disposed"
export type Initialization = "ready" | Failure

export interface AudioSupport {
  webAudio: boolean
  offlineAudio: boolean
  hrtf: boolean
  stereoPanner: boolean
}

function getAudioContextCtor(): typeof AudioContext | undefined {
  if (typeof globalThis.AudioContext === "function") return globalThis.AudioContext
  const webkit = (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  return typeof webkit === "function" ? webkit : undefined
}

export function available() {
  return getAudioContextCtor() !== undefined
}

export function getAudioSupport(): AudioSupport {
  const Ctor = getAudioContextCtor()
  const proto = Ctor?.prototype as Partial<AudioContext> | undefined
  return {
    webAudio: Ctor !== undefined,
    offlineAudio: typeof globalThis.OfflineAudioContext === "function",
    hrtf: typeof proto?.createPanner === "function",
    stereoPanner: typeof proto?.createStereoPanner === "function",
  }
}

function running(ctx: AudioContext) {
  return ctx.state === "running"
}

// Some autoplay policies leave resume pending indefinitely. Never enqueue a cue on that promise.
async function unlock(ctx: AudioContext): Promise<Initialization> {
  if (running(ctx)) return "ready"
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      ctx.resume(),
      new Promise((resolve) => {
        timer = setTimeout(resolve, 1200)
      }),
    ])
    return running(ctx) ? "ready" : "blocked"
  } catch {
    return "blocked"
  } finally {
    clearTimeout(timer)
  }
}

export function lifecycle(interrupt: () => void) {
  let current: Output | undefined
  let pending: Promise<Initialization> | undefined
  let disposed = false
  function detach() {
    if (!current) return
    current.ctx.onstatechange = null
    interrupt()
    current.disconnect()
    current = undefined
    pending = undefined
  }
  async function initialize(volume: number): Promise<Initialization> {
    if (disposed) return "disposed"
    if (!available()) return "unavailable"
    if (current?.ctx.state === "closed") detach()
    if (pending) return pending
    if (current?.ctx.state === "running") return "ready"
    if (globalThis.navigator?.userActivation?.isActive === false) return "blocked"
    try {
      if (!current) {
        const Ctor = getAudioContextCtor()
        if (!Ctor) return "unavailable"
        const ctx = new Ctor({ latencyHint: "interactive" })
        try {
          current = output(ctx, volume)
        } catch (error) {
          await ctx.close().catch(() => {})
          throw error
        }
        ctx.onstatechange = () => {
          if (ctx !== current?.ctx || ctx.state === "running") return
          if (ctx.state === "closed") detach()
          else {
            interrupt()
            current.clear()
          }
        }
      }
      const device = current
      pending = unlock(device.ctx).then((result) => {
        if (device === current) pending = undefined
        return disposed ? "disposed" : device === current ? result : "blocked"
      })
      return pending
    } catch (error) {
      return error instanceof DOMException && error.name === "NotAllowedError"
        ? "blocked"
        : "failed"
    }
  }
  return {
    get current() {
      return current
    },
    get disposed() {
      return disposed
    },
    initialize,
    async dispose() {
      disposed = true
      const ctx = current?.ctx
      detach()
      try {
        if (ctx && ctx.state !== "closed") await ctx.close()
        return "disposed" as const
      } catch {
        return "failed" as const
      }
    },
  }
}
