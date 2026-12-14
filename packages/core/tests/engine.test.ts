import { afterEach, expect, test, vi } from "vitest"
import { createDiagnostics } from "../src/presets/diagnostics"
import type { PlayResult } from "../src"

class NodeStub {
  gain = {
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  }
  frequency = this.gain
  connect = (node: NodeStub) => node
  disconnect = vi.fn()
  start = vi.fn()
  stop = vi.fn()
  onended: (() => void) | null = null
}

function setup() {
  const nodes: NodeStub[] = []
  const sources: NodeStub[] = []
  const createGain = () => {
    const node = new NodeStub()
    nodes.push(node)
    return node
  }
  const ctx = {
    createGain,
    createOscillator: () => {
      const source = createGain()
      sources.push(source)
      return source
    },
    sampleRate: 48000,
    currentTime: 10,
    state: "running",
    close: vi.fn(async () => {}),
    resume: vi.fn(async () => {}),
  }
  const constructor = vi.fn(function () {
    return ctx
  })
  vi.stubGlobal("AudioContext", constructor)
  const engine = createDiagnostics()
  return { ctx, engine, nodes, sources, constructor }
}
function handle(result: PlayResult) {
  if (result.status !== "started") throw Error(result.status)
  return result.playback
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

test("one activation, native note scheduling, immutable replay, completion and cleanup", async () => {
  const { engine, constructor, nodes, sources, ctx } = setup()
  const options = { duration: 400, pitch: 1.5 }
  const pending = engine.play("test-pair", options)
  options.pitch = 2
  const first = handle(await pending)
  expect(sources[0]!.start).toHaveBeenCalledWith(10)
  expect(sources[0]!.frequency.setValueAtTime).toHaveBeenCalledWith(660, 10)
  expect(sources[1]!.start).toHaveBeenCalledWith(10.2)
  expect(sources[1]!.stop.mock.calls[0]![0]).toBeCloseTo(10.4)
  expect(first.pause()).toBe("unavailable")
  expect(first.state).toBe("playing")
  sources[1]!.onended!()
  expect(await first.finished).toBe("ended")
  expect(first.position).toBe(400)
  expect(nodes.slice(1).every((n) => n.disconnect.mock.calls.length === 1)).toBe(true)
  const replay = handle(await first.replay())
  expect(sources[2]!.frequency.setValueAtTime).toHaveBeenCalledWith(660, 10)
  expect(constructor).toHaveBeenCalledTimes(1)
  ctx.currentTime += 0.1
  replay.stop()
  expect(await replay.finished).toBe("stopped")
  expect(sources[3]!.stop.mock.calls.at(-1)![0]).toBeCloseTo(10.104)
  sources[3]!.onended!()
  expect(engine.activeCount).toBe(0)
  await engine.dispose()
  expect(nodes.every((n) => n.disconnect.mock.calls.length === 1)).toBe(true)
})

test("rapid activation, oldest replacement, limit reduction, stop and disposal", async () => {
  const { engine, constructor, ctx } = setup()
  const [a, b] = await Promise.all([engine.play("test-sine"), engine.play("test-sine")])
  expect(handle(a!).state).toBe("replaced")
  expect(handle(b!).state).toBe("playing")
  engine.configure({ overlap: true, maxPolyphony: 2 })
  const voices = await Promise.all(
    Array.from({ length: 100 }, () => engine.play("test-sine").then(handle)),
  )
  expect(voices.filter((v) => v.state === "replaced")).toHaveLength(98)
  expect(engine.activeCount).toBe(2)
  engine.configure({ maxPolyphony: 1 })
  expect(voices.at(-2)!.state).toBe("replaced")
  expect(voices.at(-1)!.state).toBe("playing")
  engine.stopAll()
  expect(voices.at(-1)!.state).toBe("stopped")
  const last = handle(await engine.play("test-sine"))
  await engine.dispose()
  await engine.dispose()
  expect(constructor).toHaveBeenCalledTimes(1)
  expect(ctx.close).toHaveBeenCalledTimes(1)
  expect(await last.finished).toBe("disposed")
  expect(await last.replay()).toEqual({ status: "disposed" })
  expect(() => engine.configure({})).toThrow(/disposed/)
})

test("monitor gain ramps independently and silence never queues audio", async () => {
  const { engine, constructor, nodes } = setup()
  engine.configure({ muted: true })
  expect(await engine.play("test-sine")).toEqual({ status: "muted" })
  expect(constructor).not.toHaveBeenCalled()
  engine.configure({ muted: false })
  const playing = handle(await engine.play("test-sine"))
  engine.configure({ volume: 0.2 })
  expect(nodes[0]!.gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(0.2, 10.004)
  expect(nodes[3]!.gain.linearRampToValueAtTime.mock.calls[0]![0]).toBeCloseTo(0.28)
  engine.configure({ volume: 0 })
  expect(await playing.finished).toBe("muted")
  expect(await engine.play("test-sine")).toEqual({ status: "muted" })
  engine.configure({ volume: 1 })
  expect(engine.activeCount).toBe(0)
})

test("concurrent blocked starts time out, allow retry and respect pending cancellation", async () => {
  vi.useFakeTimers()
  const { ctx, engine, constructor } = setup()
  ctx.state = "suspended"
  ctx.resume.mockImplementationOnce(() => new Promise(() => {}))
  const requests = Promise.all([engine.initialize(), engine.initialize()])
  await vi.advanceTimersByTimeAsync(1200)
  expect(await requests).toEqual(["blocked", "blocked"])
  expect(ctx.resume).toHaveBeenCalledTimes(1)
  ctx.resume.mockRejectedValueOnce(new Error("denied"))
  expect(await engine.initialize()).toBe("blocked")
  ctx.resume.mockImplementation(async () => {
    ctx.state = "running"
  })
  const pending = engine.play("test-sine")
  engine.stopAll()
  expect(await pending).toEqual({ status: "cancelled" })
  expect(engine.activeCount).toBe(0)
  expect(await engine.initialize()).toBe("ready")
  expect(constructor).toHaveBeenCalledTimes(1)
})

test("gesture gate and scheduling failure leave no playing voice", async () => {
  const { ctx, engine, constructor, nodes } = setup()
  vi.stubGlobal("navigator", { userActivation: { isActive: false } })
  expect(await engine.initialize()).toBe("blocked")
  expect(constructor).not.toHaveBeenCalled()
  vi.stubGlobal("navigator", { userActivation: { isActive: true } })
  ctx.createOscillator = () => {
    throw Error("resource limit")
  }
  expect(await engine.play("test-sine")).toEqual({ status: "failed" })
  expect(nodes[1]!.disconnect).toHaveBeenCalled()
  expect(engine.activeCount).toBe(0)
})
