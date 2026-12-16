import { expect, test } from "@playwright/test"
import { probe } from "./audio-probe"
import type { SoundOptions } from "../packages/core/src"

declare global {
  interface Window {
    production: typeof import("../tools/audio/catalog")
  }
}

test.beforeEach(async ({ page }) => {
  await probe(page)
  await page.goto("http://127.0.0.1:4174/catalog.html")
  await page.evaluate(async (path) => {
    window.production = await import(path)
  }, "/dist/catalog.js")
  expect(await page.evaluate(() => window.contexts.length)).toBe(0)
  await expect(page.locator("#sounds button")).toHaveCount(24)
})

test("both sample rates, every preset, signal quality and combined boundaries", async ({
  page,
  browser,
  browserName,
}, info) => {
  test.setTimeout(90000)
  const data = await page.evaluate(async () => {
    const { measure, catalog } = window.production
    const defaults = [],
      stress = []
    const edits: SoundOptions[] = [
      {
        pitch: 0.5,
        duration: 40,
        waveform: "sine",
        volume: 1,
        attack: 0,
        decay: 0,
        sustain: 1,
        release: 0,
      },
      {
        pitch: 2,
        duration: 40,
        waveform: "triangle",
        volume: 1,
        attack: 1000,
        decay: 1000,
        sustain: 0,
        release: 1000,
      },
      { pitch: 2, duration: 1000, volume: 1, attack: 0, decay: 0, sustain: 1, release: 0 },
      {
        pitch: 0.5,
        duration: 1000,
        waveform: "triangle",
        attack: 1000,
        decay: 0,
        sustain: 0,
        release: 0,
      },
      { volume: 0 },
    ]
    for (const rate of [44100, 48000] as const)
      for (const { id, defaults: base } of catalog) {
        const normal = await measure(id, {}, rate)
        defaults.push({ ...normal, duration: base.duration })
        for (const options of edits) {
          const s = await measure(id, options, rate)
          if (
            s.frames !== Math.round(rate * ((options.duration ?? base.duration) / 1000)) ||
            s.invalid ||
            s.clipped ||
            !(s.peak < 0.708 && s.edge < 0.01 && Math.abs(s.dc) < 0.05) ||
            (options.volume === 0 ? s.peak !== 0 : s.peak < 0.0001)
          )
            throw Error(JSON.stringify({ options, s }))
          stress.push({ peak: s.peak, edge: s.edge, dc: Math.abs(s.dc) })
        }
        const half = await measure(id, { volume: base.volume / 2 }, rate)
        if (Math.abs(half.rms - normal.rms / 2) > 1e-5) throw Error("Nonlinear volume " + id)
        const low = await measure(id, { pitch: 0.5 }, rate)
        const high = await measure(id, { pitch: 2 }, rate)
        if (!(low.hz < normal.hz && normal.hz < high.hz)) throw Error("Pitch ordering " + id)
      }
    return { defaults, stress }
  })
  await info.attach("signals", { body: JSON.stringify(data), contentType: "application/json" })
  console.log(
    browserName,
    browser.version(),
    "stress maxima",
    ...(["peak", "edge", "dc"] as const).map((k) => Math.max(...data.stress.map((s) => s[k]))),
  )
  for (const s of data.defaults) {
    expect(s.frames).toBe(Math.round((s.duration * s.rate) / 1000))
    expect(s.ms).toBeCloseTo(s.duration, 1)
    expect(s.peak).toBeLessThan(0.708)
    expect(s.rms).toBeGreaterThan(0.01)
    expect(s.hz).toBeLessThan(2200)
    expect(s.invalid + s.clipped).toBe(0)
    expect(s.edge).toBeLessThan(0.001)
    expect(Math.abs(s.dc)).toBeLessThan(0.001)
  }
  for (const rate of [44100, 48000]) {
    const sounds = data.defaults.filter((s) => s.rate === rate)
    expect(
      new Set(sounds.map((s) => s.bars.map((n) => Math.round((100 * n) / s.peak)).join())).size,
    ).toBe(24)
    const levels = (ids: string[]) => sounds.filter((s) => ids.includes(s.id)).map((s) => s.rms)
    expect(
      Math.max(...levels(["click", "tap", "hover", "select", "toggle-on", "toggle-off"])),
    ).toBeLessThan(Math.min(...levels(["success", "complete", "sparkle", "achievement"])))
  }
})

test("all production voices play, replace, overlap, pause, recover and release", async ({
  page,
}) => {
  await page.locator("#play").press("Enter")
  await expect(page.locator("#metrics")).toContainText("6615 frames")
  await expect(page.locator("#status")).toHaveText("Bubble · ended")
  expect(
    await page.evaluate(async () => {
      const { pipiu, catalog } = window.production
      const results = []
      for (const { id } of catalog) {
        const r = await pipiu.play(id)
        results.push(r.status === "started" ? await r.playback.finished : r.status)
      }
      return results
    }),
  ).toEqual(Array(24).fill("ended"))
  expect(await page.evaluate(() => window.nodes.size)).toBe(1)
  const rapid = await page.evaluate(async () => {
    const { pipiu } = window.production
    try {
      pipiu.play("bubble", { duration: 0 })
      throw Error("Unexpected acceptance")
    } catch (e) {
      if (!(e instanceof RangeError)) throw e
    }
    let r = await pipiu.play("bubble", { duration: 1000 })
    for (let i = 0; i < 20; i++) {
      if (r.status !== "started") throw Error(r.status)
      const old = r.playback
      r = await old.replay()
      if (old.state !== "replaced") throw Error(old.state)
    }
    pipiu.configure({ overlap: true, maxPolyphony: 8, volume: 1 })
    const voices = []
    for (let i = 0; i < 48; i++) {
      const next = await pipiu.play("success", { duration: 1000, volume: 1 })
      if (next.status !== "started") throw Error(next.status)
      voices.push(next.playback)
    }
    window.current = voices.at(-1)!
    return [voices.filter((v) => v.state === "replaced").length, pipiu.activeCount]
  })
  expect(rapid).toEqual([40, 8])
  await expect
    .poll(() =>
      page.evaluate(() => {
        const d = new Float32Array(2048)
        window.analyser.getFloatTimeDomainData(d)
        return Math.max(...d.map(Math.abs))
      }),
    )
    .toBeGreaterThan(0.01)
  expect(
    await page.evaluate(async () => {
      const d = new Float32Array(2048)
      window.analyser.getFloatTimeDomainData(d)
      const paused = window.current.pause()
      const resumed = await window.current.resume()
      await window.contexts[0]!.suspend()
      return [Math.max(...d.map(Math.abs)) < 0.708, paused, resumed, await window.current.finished]
    }),
  ).toEqual([true, "paused", "playing", "interrupted"])
  await page.click("#replay")
  await expect(page.locator("#status")).toHaveText("Bubble · ended")
  await page.locator("#monitor").press("Home")
  await page.click("#play")
  await expect(page.locator("#status")).toContainText("muted")
  await page.locator("#monitor").press("End")
  await expect.poll(() => page.evaluate(() => window.master.gain.value)).toBeCloseTo(1)
  await page.click("#mute")
  await page.click("#mute")
  expect(
    await page.evaluate(async () => {
      const { pipiu } = window.production
      await pipiu.dispose()
      return [pipiu.activeCount, window.nodes.size, window.contexts.map((c) => c.state)]
    }),
  ).toEqual([0, 0, ["closed"]])
})

test("review notes, filter, settings, comparison, sequences and immediate stop", async ({
  page,
}) => {
  const status = page.locator("#status")
  await page.fill("#query", "WATER")
  await page.selectOption("#category", "Feedback")
  await expect(page.locator("#sequence")).toBeDisabled()
  await page.click("#clear")
  await page.selectOption("#category", "Controls")
  await expect(page.locator("#sounds button")).toHaveCount(4)
  await page.click("#sequence")
  await expect(status).toContainText("Toggle Off")
  await page.click("#stop")
  await page.waitForTimeout(800)
  await expect(status).toHaveText("Stopped")
  await page.click("#sequence")
  await page.locator("#notes").focus()
  await page.waitForTimeout(800)
  await expect(page.locator("#name")).toHaveText("Toggle On")
  await page.click("#compare")
  await expect(status).toHaveText("Pop · ended")
  await page.locator("#duration").press("End")
  await page.locator("summary").click()
  await page.selectOption("#shape", "triangle")
  await page.locator("#attack").press("Home")
  await expect(page.locator("#metrics")).toContainText("44100 frames")
  await expect(page.locator("#graph i")).toHaveCount(80)
  const code = await page.locator("#code").innerText()
  expect(code).toContain('"triangle"')
  expect(code).toContain('"attack": 0')
  await page.click("#repeat")
  await expect(status).toContainText("1 of 3")
  await page.click("#mute")
  await page.click("#mute")
  await page.waitForTimeout(800)
  await expect(status).toHaveText("Ready")
  await expect(page.locator("#code")).toHaveText(code)
  await page.click("#reset")
  await expect(page.locator("#code")).not.toContainText("triangle")
  await page.getByLabel("Too sharp").check()
  await page.fill("#notes", "First note on laptop")
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }))
  await page.click("#export")
  const json = JSON.parse(await page.inputValue("#manual"))
  expect(json).toHaveLength(24)
  expect(json[3]).toMatchObject({ id: "pop", issues: ["Too sharp"], verdict: "Needs refinement" })
  await page.reload()
  await page.locator('#sounds button[value="pop"]').click()
  await expect(page.locator("#notes")).toHaveValue("First note on laptop")
  await page.selectOption("#verdict", "Approved")
  await expect(page.getByLabel("Too sharp")).not.toBeChecked()
  await page.emulateMedia({ colorScheme: "dark" })
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 860 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test("offline and clipboard failures leave code and live playback available", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(window, "OfflineAudioContext", { value: undefined })
    Object.defineProperty(navigator, "clipboard", { value: undefined })
  })
  await page.click("#play")
  await expect(page.locator("#metrics")).toContainText("unavailable")
  await expect(page.locator("#status")).toHaveText("Bubble · ended")
  await page.click("#copy")
  await expect(page.locator("#copied")).toContainText("Select")
  await expect(page.locator("#code")).toContainText('pipiu.play("bubble")')
})
