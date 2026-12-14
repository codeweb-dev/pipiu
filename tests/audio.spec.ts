import { expect, test } from "@playwright/test"
import type { Playback } from "../packages/core/src"

declare global {
  interface Window {
    lab: typeof import("../tools/audio/review")
    contexts: AudioContext[]
    master: GainNode
    analyser: AnalyserNode
    current: Playback
    nodes: Set<AudioNode>
  }
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.contexts = []
    window.nodes = new Set()
    const { connect, disconnect } = AudioNode.prototype
    AudioNode.prototype.connect = new Proxy(connect, {
      apply(target, node, args) {
        if (node.context instanceof Native) window.nodes.add(node)
        return Reflect.apply(target, node, args)
      },
    })
    AudioNode.prototype.disconnect = new Proxy(disconnect, {
      apply(target, node, args) {
        window.nodes.delete(node)
        return Reflect.apply(target, node, args)
      },
    })
    const Native = AudioContext
    window.AudioContext = class extends Native {
      constructor(options?: AudioContextOptions) {
        super(options)
        window.contexts.push(this)
      }
      createGain() {
        const gain = super.createGain()
        if (!window.master || window.master.context !== this) {
          window.master = gain
          window.analyser = this.createAnalyser()
          gain.connect(window.analyser)
        }
        return gain
      }
    }
  })
  await page.goto("http://127.0.0.1:4174/")
  await page.evaluate(async (path) => {
    window.lab = await import(path)
  }, "/dist/review.js")
  expect(await page.evaluate(() => window.contexts.length)).toBe(0)
})

test("gesture starts a real signal, live gain changes, pause, resume and replay", async ({
  page,
}) => {
  const status = page.locator("#status")
  await page.selectOption("#sound", "test-pair")
  await page.locator("#play").press("Enter")
  await expect(status).toContainText("playing")
  await expect
    .poll(() =>
      page.evaluate(() => {
        const samples = new Float32Array(2048)
        window.analyser.getFloatTimeDomainData(samples)
        return Math.max(...samples)
      }),
    )
    .toBeGreaterThan(0.005)
  await page.click("#pause")
  await expect(status).toContainText("paused")
  await expect(page.locator("#peak")).toContainText("44100 frames")
  expect(await page.evaluate(() => window.master.context.state)).toBe("running")
  await page.click("#pause")
  await expect(status).toContainText("ended")
  await page.click("#replay")
  await expect(status).toContainText("playing")
  await page.locator("#monitor").press("End")
  await expect.poll(() => page.evaluate(() => window.master.gain.value)).toBeCloseTo(1)
  await page.check("#mute")
  await expect(status).toContainText("Preview muted · Active voices 0")
  await page.click("#play")
  await page.uncheck("#mute")
  expect(await page.evaluate(() => [window.contexts.length, window.lab.pipiu.activeCount])).toEqual(
    [1, 0],
  )
  await page.click("#play")
  await page.click("#stop")
  await expect(status).toContainText("stopped")
})

test("bounded rapid playback, saved position, interruption, recovery and disposal", async ({
  page,
}) => {
  await page.click("#play")
  await expect(page.locator("#status")).toContainText("playing")
  const result = await page.evaluate(async () => {
    const { pipiu } = window.lab
    pipiu.configure({ overlap: true, maxPolyphony: 8, volume: 1 })
    const voices: Playback[] = []
    for (let i = 0; i < 80; i++) {
      const r = await pipiu.play("test-pair", { volume: 1 })
      if (r.status !== "started") throw Error(r.status)
      voices.push(r.playback)
    }
    window.current = voices[79]!
    return [voices.filter((v) => v.state === "replaced").length, pipiu.activeCount]
  })
  expect(result).toEqual([72, 8])
  await expect.poll(() => page.evaluate(() => window.current.position)).toBeGreaterThan(20)
  const peak = await page.evaluate(() => {
    const d = new Float32Array(2048)
    window.analyser.getFloatTimeDomainData(d)
    return Math.max(...d.map(Math.abs))
  })
  expect(peak).toBeLessThan(1)
  const held = await page.evaluate(() => {
    window.current.pause()
    return window.current.position
  })
  expect(await page.evaluate(() => window.current.position)).toBe(held)
  expect(await page.evaluate(() => window.current.resume())).toBe("playing")
  expect(await page.evaluate(() => window.current.position)).toBeGreaterThanOrEqual(held)
  expect(
    await page.evaluate(async () => {
      await window.contexts[0]!.suspend()
      return window.current.finished
    }),
  ).toBe("interrupted")
  await page.click("#play")
  await expect(page.locator("#status")).toContainText("playing")
  expect(await page.evaluate(() => window.contexts.length)).toBe(1)
  await page.evaluate(() => window.contexts[0]!.close())
  await expect(page.locator("#status")).toContainText("interrupted")
  await page.click("#play")
  await expect(page.locator("#status")).toContainText("playing")
  expect(
    await page.evaluate(async () => {
      const { pipiu } = window.lab
      await pipiu.dispose()
      return [pipiu.activeCount, window.contexts.map((c) => c.state), await pipiu.initialize()]
    }),
  ).toEqual([0, ["closed", "closed"], "disposed"])
})

test("rapid replay, stopped resume and ended voices release real nodes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.click("#play")
  await expect(page.locator("#status")).toContainText("playing")
  expect(
    await page.evaluate(async () => {
      const { pipiu } = window.lab
      let r = await pipiu.play("test-harmonics")
      for (let i = 0; i < 25; i++) {
        if (r.status !== "started") throw Error(r.status)
        const prev = r.playback
        r = await prev.replay()
        if (prev.state !== "replaced" || pipiu.activeCount !== 1) throw Error(prev.state)
      }
      if (r.status !== "started") throw Error(r.status)
      r.playback.pause()
      const pending = r.playback.resume()
      r.playback.stop()
      return pending
    }),
  ).toBe("stopped")
  expect(
    await page.evaluate(async () => {
      const { pipiu, diagnostics } = window.lab
      pipiu.configure({ overlap: true, maxPolyphony: 8 })
      return Promise.all(
        diagnostics.map(async (sound) => {
          const r = await pipiu.play(sound.id, { duration: 150 })
          return r.status === "started" ? r.playback.finished : r.status
        }),
      )
    }),
  ).toEqual(Array(8).fill("ended"))
  expect(await page.evaluate(() => [window.nodes.size, window.lab.pipiu.activeCount])).toEqual([
    1, 0,
  ])
  await page.evaluate(() => window.lab.pipiu.dispose())
  expect(await page.evaluate(() => window.nodes.size)).toBe(0)
})

test("unavailable, denied and failed initialization are recoverable", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(window, "AudioContext", { value: undefined, configurable: true })
  })
  await page.click("#play")
  await expect(page.locator("#status")).toContainText("unavailable")
  for (const name of ["NotAllowedError", "UnknownError"]) {
    await page.evaluate((name) => {
      Object.defineProperty(window, "AudioContext", {
        value: class {
          constructor() {
            throw new DOMException("denied", name)
          }
        },
        configurable: true,
      })
    }, name)
    await page.click("#play")
    await expect(page.locator("#status")).toContainText(
      name === "NotAllowedError" ? "blocked" : "failed",
    )
  }
})

test("real offline signals, peaks, fades, timing, pitch and parameter extremes", async ({
  page,
  browserName,
  browser,
}) => {
  const signals = await page.evaluate(async () => {
    const { diagnostics, render, resolve } = window.lab
    async function measure(...args: Parameters<typeof resolve>) {
      const recipe = resolve(...args)
      const buffer = await render(recipe, 44100)
      const d = buffer.getChannelData(0)
      let crossings = 0,
        peak = 0,
        early = 0,
        gap = 0
      for (let i = 0; i < d.length; i++) {
        if (d[i]! > 0 && d[i - 1]! <= 0) crossings++
        const a = Math.abs(d[i]!)
        peak = Math.max(peak, a)
        if (i < 441) early = Math.max(early, a)
        if (i > d.length * 0.45 && i < d.length * 0.49) gap = Math.max(gap, a)
      }
      return {
        id: args[0],
        frames: d.length,
        ms: recipe.config.duration,
        peak,
        early,
        gap,
        edge: Math.max(Math.abs(d[0]!), Math.abs(d[d.length - 1]!)),
        hz: crossings / buffer.duration,
      }
    }
    const normal = [],
      extreme = []
    for (const sound of diagnostics) {
      normal.push(await measure(sound.id, {}))
      extreme.push(
        await measure(sound.id, {
          duration: 40,
          attack: 1000,
          decay: 1000,
          sustain: 1,
          release: 0,
          pitch: 2,
          volume: 1,
        }),
      )
    }
    const noise = resolve("test-noise", {})
    const a = (await render(noise, 48000)).getChannelData(0)
    const b = (await render(noise, 48000)).getChannelData(0)
    return {
      seeded: a.every((sample, i) => sample === b[i]),
      normal,
      extreme,
      quiet: await measure("test-sine", { volume: 0 }),
      high: await measure("test-sine", { pitch: 1.5, volume: 0.35 }),
    }
  })
  console.log(
    browserName,
    browser.version(),
    signals.normal.map((s) => [s.id, s.peak.toFixed(4), s.edge.toFixed(5)]),
    "40 ms max peak",
    Math.max(...signals.extreme.map((s) => s.peak)),
    "40 ms max edge",
    Math.max(...signals.extreme.map((s) => s.edge)),
  )
  for (const s of [...signals.normal, ...signals.extreme]) {
    expect(s.frames).toBe(Math.round(s.ms * 44.1))
    expect(Number.isFinite(s.peak)).toBe(true)
    expect(s.peak).toBeGreaterThan(0.001)
    expect(s.peak).toBeLessThan(0.708)
    expect(s.edge, s.id).toBeLessThan(0.01)
  }
  expect(signals.seeded).toBe(true)
  const sine = signals.normal.find((s) => s.id === "test-sine")!
  expect(sine.hz).toBeCloseTo(440, -1)
  expect(signals.high.hz).toBeCloseTo(660, -1)
  expect(signals.high.peak).toBeCloseTo(sine.peak / 2, 2)
  expect(signals.quiet.peak).toBe(0)
  expect(signals.normal.find((s) => s.id === "test-swell")!.early).toBeLessThan(sine.early / 5)
  expect(signals.normal.find((s) => s.id === "test-pair")!.gap).toBe(0)
})
