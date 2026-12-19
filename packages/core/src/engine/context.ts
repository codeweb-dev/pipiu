import { output, type Output } from "./output"

export type Failure = "unavailable" | "blocked" | "failed" | "disposed"
export type Initialization = "ready" | Failure
type ContextState = AudioContextState | "interrupted"

const UNLOCK_TIMEOUT_MS = 1200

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

function isClosed(ctx: AudioContext) {
  return (ctx.state as ContextState) === "closed"
}

function getUserActivation(): UserActivation | undefined {
  return globalThis.navigator?.userActivation
}

function isActivationActive(): boolean | undefined {
  return getUserActivation()?.isActive
}

function hasBeenActivated(): boolean | undefined {
  return getUserActivation()?.hasBeenActive
}

function createAudioContext(Ctor: typeof AudioContext): AudioContext {
  try {
    return new Ctor({ latencyHint: "interactive" })
  } catch (error) {
    // Legacy webkitAudioContext implementations may reject options objects with TypeError.
    if (error instanceof TypeError) return new Ctor()
    throw error
  }
}

function safeResume(ctx: AudioContext): Promise<void> | undefined {
  try {
    const promise = ctx.resume()
    if (promise && typeof promise.then === "function") {
      // Attach a rejection handler immediately so timed-out or warm-up calls never emit unhandled rejections.
      promise.catch(() => {})
      return promise
    }
    return undefined
  } catch (error) {
    return Promise.reject(error)
  }
}

function bindRecoveryListeners(handlers: {
  onVisible: () => void
  onPageHide: () => void
  onPageShow: (event: Event) => void
}): () => void {
  const cleanups: (() => void)[] = []
  const doc = globalThis.document
  if (doc && typeof doc.addEventListener === "function") {
    const onVisibilityChange = () => {
      if (doc.visibilityState === "visible") handlers.onVisible()
    }
    doc.addEventListener("visibilitychange", onVisibilityChange)
    cleanups.push(() => doc.removeEventListener("visibilitychange", onVisibilityChange))
  }
  const win = globalThis.window
  if (win && typeof win.addEventListener === "function") {
    win.addEventListener("pagehide", handlers.onPageHide)
    win.addEventListener("pageshow", handlers.onPageShow)
    cleanups.push(() => {
      win.removeEventListener("pagehide", handlers.onPageHide)
      win.removeEventListener("pageshow", handlers.onPageShow)
    })
  }
  return () => {
    for (const cleanup of cleanups) cleanup()
  }
}

export function lifecycle(interrupt: () => void, isMuted?: () => boolean) {
  let current: Output | undefined
  let pending: Promise<Initialization> | undefined
  let pendingActivated = false
  let pendingTimer: ReturnType<typeof setTimeout> | undefined
  let settlePending: ((result: Initialization) => void) | undefined
  let removeListeners: (() => void) | undefined
  let disposed = false
  let hasRun = false

  function clearPendingTimer() {
    if (pendingTimer !== undefined) {
      clearTimeout(pendingTimer)
      pendingTimer = undefined
    }
  }

  function armTimeout(device: Output) {
    clearPendingTimer()
    pendingTimer = setTimeout(() => {
      pendingTimer = undefined
      settlePending?.(running(device.ctx) ? "ready" : "blocked")
    }, UNLOCK_TIMEOUT_MS)
  }

  function attemptSilentRecovery() {
    if (disposed || !current || pending || !hasRun || isMuted?.()) return
    const { ctx } = current
    if (isClosed(ctx)) {
      detach()
      return
    }
    if (running(ctx) || hasBeenActivated() === false) return
    void safeResume(ctx)?.catch(() => {})
  }

  function detach() {
    const previous = current
    const settle = settlePending
    current = undefined
    pending = undefined
    pendingActivated = false
    settlePending = undefined
    hasRun = false
    clearPendingTimer()
    removeListeners?.()
    removeListeners = undefined
    if (previous) {
      previous.ctx.onstatechange = null
      interrupt()
      previous.disconnect()
    }
    settle?.(disposed ? "disposed" : "failed")
  }

  // Some autoplay policies leave resume() pending indefinitely. Never enqueue a cue on that raw promise.
  function startUnlock(device: Output, activated: boolean): Promise<Initialization> {
    pendingActivated = activated
    let finish!: (result: Initialization) => void
    const attempt = new Promise<Initialization>((resolve) => {
      let settled = false
      finish = (result: Initialization) => {
        if (settled) return
        settled = true
        clearPendingTimer()
        if (settlePending === finish) settlePending = undefined
        if (device === current) {
          pending = undefined
          pendingActivated = false
        }
        if (disposed) resolve("disposed")
        else if (device !== current) resolve("failed")
        else resolve(result)
      }
    })
    // Assign pending before invoking resume() so synchronous statechange callbacks cannot leave a stale pending promise.
    pending = attempt
    settlePending = finish
    armTimeout(device)
    const resumed = safeResume(device.ctx)
    if (!resumed) {
      if (running(device.ctx)) {
        hasRun = true
        finish("ready")
      }
      return attempt
    }
    resumed.then(
      () => {
        if (running(device.ctx)) {
          hasRun = true
          finish("ready")
        } else {
          finish("blocked")
        }
      },
      () => {
        finish("blocked")
      },
    )
    return attempt
  }

  function initialize(volume: number): Promise<Initialization> {
    if (disposed) return Promise.resolve("disposed")
    if (!available()) return Promise.resolve("unavailable")
    if (current && isClosed(current.ctx)) detach()
    if (current && running(current.ctx)) {
      hasRun = true
      return Promise.resolve("ready")
    }
    const activated = isActivationActive()
    if (pending && current) {
      const attempt = pending
      // If an earlier non-gesture attempt is stalling, trigger resume() inside this trusted gesture while sharing the pending promise.
      if (!pendingActivated && activated === true) {
        const device = current
        const settle = settlePending
        pendingActivated = true
        armTimeout(device)
        const resumed = safeResume(device.ctx)
        resumed?.then(
          () => {
            if (running(device.ctx)) {
              hasRun = true
              settle?.("ready")
            }
          },
          () => {
            if (!running(device.ctx)) settle?.("blocked")
          },
        )
      }
      return attempt
    }
    if (!current) {
      if (activated === false) return Promise.resolve("blocked")
      const Ctor = getAudioContextCtor()
      if (!Ctor) return Promise.resolve("unavailable")
      let ctx: AudioContext
      try {
        ctx = createAudioContext(Ctor)
      } catch (error) {
        return Promise.resolve(
          error instanceof DOMException && error.name === "NotAllowedError" ? "blocked" : "failed",
        )
      }
      let device: Output
      try {
        device = output(ctx, volume)
      } catch (error) {
        void ctx.close().catch(() => {})
        return Promise.resolve(
          error instanceof DOMException && error.name === "NotAllowedError" ? "blocked" : "failed",
        )
      }
      current = device
      ctx.onstatechange = () => {
        if (ctx !== current?.ctx) return
        if (running(ctx)) {
          hasRun = true
          settlePending?.("ready")
          return
        }
        if (isClosed(ctx)) detach()
        else {
          interrupt()
          current.clear()
        }
      }
      removeListeners = bindRecoveryListeners({
        onVisible: attemptSilentRecovery,
        onPageHide: () => {
          if (!current) return
          interrupt()
          current.clear()
          settlePending?.("blocked")
        },
        onPageShow: (event) => {
          if ((event as PageTransitionEvent).persisted) attemptSilentRecovery()
        },
      })
      if (running(device.ctx)) {
        hasRun = true
        return Promise.resolve("ready")
      }
    } else if (activated === false && !(hasRun && hasBeenActivated() === true)) {
      return Promise.resolve("blocked")
    }
    return startUnlock(current, activated === true)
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
        if (ctx && !isClosed(ctx)) await ctx.close()
        return "disposed" as const
      } catch {
        return "failed" as const
      }
    },
  }
}
