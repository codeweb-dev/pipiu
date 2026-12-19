import { schedule, seconds, type Recipe } from "./schedule"

const fade = 0.004

// Reconstruct the current linear gain even in browsers without cancelAndHoldAtTime.
function fader(node: GainNode, initial: number) {
  let from = initial,
    to = initial,
    start = 0
  node.gain.value = initial
  return (target: number, now: number) => {
    const progress = Math.max(0, Math.min(1, (now - start) / fade))
    from += (to - from) * progress
    start = now
    to = target
    node.gain.cancelScheduledValues(now)
    node.gain.setValueAtTime(from, now)
    node.gain.linearRampToValueAtTime(to, now + fade)
    return from
  }
}

export function output(ctx: AudioContext, volume: number) {
  const master = ctx.createGain()
  master.connect(ctx.destination)
  const level = fader(master, volume)
  const playing = new Set<ReturnType<typeof fader>>()
  const fading = new Set<() => void>()
  function rebalance(now: number) {
    for (const gain of playing) gain(1 / playing.size, now)
  }
  function start(recipe: Recipe, ended: () => void, buffer?: AudioBuffer, offset = 0) {
    const node = ctx.createGain()
    const gain = fader(node, 0)
    node.connect(master)
    const at = ctx.currentTime + seconds(offset > 0 ? 0 : (recipe.config.delay ?? 0))
    let graph: ReturnType<typeof schedule>
    let released = false
    function release() {
      if (released) return
      released = true
      fading.delete(release)
      graph.disconnect()
      node.disconnect()
    }
    try {
      graph = schedule(
        ctx,
        node,
        at,
        recipe,
        () => {
          release()
          if (playing.delete(gain)) {
            rebalance(ctx.currentTime)
            ended()
          }
        },
        buffer,
        offset,
      )
    } catch (error) {
      node.disconnect()
      throw error
    }
    playing.add(gain)
    rebalance(at)
    return {
      position: () => offset + Math.max(0, ctx.currentTime - at),
      stop() {
        const now = ctx.currentTime
        playing.delete(gain)
        const audible = ctx.state === "running" && gain(0, now) > 0
        graph.stop(audible ? now + fade : now)
        if (audible) {
          fading.add(release)
          if (fading.size > 8) fading.values().next().value?.()
        } else release()
        rebalance(now)
      },
    }
  }
  function clear() {
    for (const release of fading) release()
  }
  return {
    ctx,
    start,
    clear,
    volume: (value: number) => level(value, ctx.currentTime),
    disconnect() {
      clear()
      master.disconnect()
    },
  }
}
export type Output = ReturnType<typeof output>
