import { expect, test, type Page } from "@playwright/test"
import { readFile } from "node:fs/promises"
import { catalog } from "../packages/core/src"
import { probe } from "./audio-probe"

async function wav(page: Page, name: string, id: string) {
  const pending = page.waitForEvent("download")
  await page.getByRole("button", { name, exact: true }).click()
  const download = await pending
  expect(download.suggestedFilename()).toBe("pipiu-" + id + ".wav")
  return readFile(await download.path())
}

test("sampler pitch updates playback, the example and the WAV without changing saved edits", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Play Heart" }).click()
  const original = await wav(page, "Download WAV", "heart")
  await page.getByRole("button", { name: "Lower" }).click()
  await expect(page.locator(".selection [role=status]")).toHaveText("Finished")
  await expect(page.locator(".integration pre")).toContainText(
    'await pipiu.play("heart", { pitch: 0.75 })',
  )
  await expect(page.getByRole("link", { name: "Save WAV" })).toHaveCount(0)
  const lower = await wav(page, "Download WAV", "heart")
  expect(lower.length).toBe(original.length)
  expect(lower.equals(original)).toBe(false)
  await page.locator(".intro").getByRole("link", { name: "Playground" }).click()
  await expect(page.getByRole("combobox", { name: "Sound" })).toHaveValue("heart")
  await expect(page.getByRole("slider", { name: "Pitch" })).toHaveValue("1")
})

test("all default WAVs decode and edited export remains deterministic and independent of gain", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4174/catalog.html")
  const results = await page.evaluate(async (path) => {
    const { catalog, exportWav, pipiu }: typeof import("../tools/audio/catalog") = await import(
      path
    )
    const results = []
    for (const rate of [44100, 48000] as const) {
      const decoder = new OfflineAudioContext(1, 1, rate)
      for (const { id, defaults } of catalog) {
        const data = await exportWav(id, {}, rate)
        const header = new DataView(data)
        const decoded = await decoder.decodeAudioData(data.slice(0))
        const expected = Math.round((defaults.duration / 1000) * rate)
        const samples = decoded.getChannelData(0)
        if (
          data.byteLength !== 44 + expected * 2 ||
          header.getUint32(4, true) !== data.byteLength - 8 ||
          header.getUint32(40, true) !== expected * 2 ||
          decoded.length !== expected ||
          decoded.sampleRate !== rate ||
          decoded.numberOfChannels !== 1 ||
          !samples.some((sample) => sample !== 0) ||
          samples.some((sample) => !Number.isFinite(sample) || Math.abs(sample) >= 1)
        )
          throw new Error("Unexpected WAV for " + id + " at " + rate)
        results.push(id)
      }
    }
    const options = {
      volume: 0.8,
      duration: 40.5,
      pitch: 1.2,
      waveform: "triangle",
      attack: 1000,
      release: 1000,
    } as const
    const first = new Uint8Array(await exportWav("send", options))
    pipiu.configure({ muted: true, volume: 0.3 })
    const second = new Uint8Array(await exportWav("send", options))
    const silence = new Uint8Array(await exportWav("send", { ...options, volume: 0 }))
    return {
      count: results.length,
      identical: first.every((byte, i) => byte === second[i]),
      silent: silence.subarray(44).every((byte) => byte === 0),
      frames: (first.length - 44) / 2,
    }
  }, "/dist/catalog.js")
  expect(results).toEqual({ count: 48, identical: true, silent: true, frames: 1786 })
})

test("editor saves per-preset edits and exports exactly the current recipe while muted", async ({
  page,
}) => {
  await probe(page)
  await page.goto("/playground/?sound=bubble")
  const pitch = page.getByRole("slider", { name: "Pitch" })
  const soundVolume = page.getByRole("slider", { name: "Sound volume" })
  const duration = page.getByRole("slider", { name: "Duration" })
  const snippet = page.getByRole("tabpanel").locator("pre")
  const wave = page.locator(".editor-wave path")
  await expect(page.getByRole("heading", { name: "Customize Bubble" })).toBeVisible()
  const before = await wave.getAttribute("d")
  await pitch.press("ArrowRight")
  await duration.press("End")
  await soundVolume.press("End")
  await page.getByText("Advanced", { exact: true }).click()
  await page.getByRole("combobox", { name: "Waveform" }).selectOption("triangle")
  await page.getByRole("slider", { name: "Attack" }).press("End")
  await expect(wave).not.toHaveAttribute("d", before!)
  await expect(page.locator(".editor .duration")).toHaveText("1000 ms")
  await expect(snippet).toContainText('"waveform": "triangle"')
  await expect(snippet).toContainText('"attack": 1000')
  await expect(snippet).toContainText('"pitch": 1.05')
  const code = await snippet.textContent()
  const first = await wav(page, "Download WAV", "bubble")
  expect(first.readUInt32LE(40)).toBe(44100 * 2)
  await page.getByRole("slider", { name: "Preview volume" }).press("Home")
  await page.getByRole("button", { name: "Mute previews" }).click()
  expect(await snippet.textContent()).toBe(code)
  expect((await wav(page, "Download WAV", "bubble")).equals(first)).toBe(true)
  await page.reload()
  await expect(page.getByRole("button", { name: "Mute previews" })).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await expect(soundVolume).toHaveValue("1")
  expect(await snippet.textContent()).toBe(code)
  const muted = await wav(page, "Download WAV", "bubble")
  expect(muted.length).toBe(first.length)
  let maxPcmDifference = 0
  for (let offset = 44; offset < muted.length; offset += 2)
    maxPcmDifference = Math.max(
      maxPcmDifference,
      Math.abs(muted.readInt16LE(offset) - first.readInt16LE(offset)),
    )
  expect(maxPcmDifference).toBeLessThanOrEqual(1)
  await page.getByRole("button", { name: "Play Bubble", exact: true }).click()
  await expect(page.locator("#editor-status")).toHaveText("Preview volume is zero")
  expect(await page.evaluate(() => window.contexts.length)).toBe(0)
  await page.getByRole("combobox", { name: "Sound", exact: true }).selectOption("success")
  await expect(page).toHaveURL(/sound=success/)
  await expect(pitch).toHaveValue("1")
  await pitch.press("End")
  await page.getByRole("combobox", { name: "Sound", exact: true }).selectOption("bubble")
  await expect(pitch).toHaveValue("1.05")
  await page.getByRole("button", { name: "Reset" }).click()
  await expect(pitch).toHaveValue("1")
  await expect(duration).toHaveValue("150")
  await expect(page.getByRole("button", { name: "Mute previews" })).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await page.reload()
  await expect(page.getByRole("button", { name: "Reset" })).toBeDisabled()
  const restored = await wav(page, "Download WAV", "bubble")
  const defaults = catalog.find(({ id }) => id === "bubble")!.defaults
  expect(restored.readUInt32LE(40)).toBe(Math.round((defaults.duration / 1000) * 44100) * 2)
  await page.goto("/sounds/")
  const fromLibrary = await wav(page, "Download Bubble WAV", "bubble")
  expect(fromLibrary.equals(restored)).toBe(true)
})

test("editor transport follows the audio clock and editing discards a paused preview", async ({
  page,
}) => {
  await probe(page)
  await page.goto("/playground/?sound=bubble")
  await page.getByRole("slider", { name: "Duration" }).press("End")
  const controls = page.getByRole("region", { name: "Preview" })
  const status = page.locator("#editor-status")
  await controls.getByRole("button", { name: "Play Bubble", exact: true }).click()
  await controls.getByRole("button", { name: "Pause", exact: true }).click()
  await expect(status).toHaveText("Paused")
  const head = controls.getByRole("progressbar", { name: "Playback progress" })
  await expect(head).toBeAttached()
  const paused = await head.getAttribute("aria-valuenow")
  expect(Number(paused)).toBeLessThan(100)
  await controls.getByRole("button", { name: "Resume", exact: true }).click()
  await expect(status).toHaveText("Finished")
  await controls.getByRole("button", { name: "Replay from start" }).click()
  await controls.getByRole("button", { name: "Pause", exact: true }).click()
  await page.getByRole("slider", { name: "Pitch" }).press("End")
  await expect(status).toHaveText("Ready")
  await expect(controls.getByRole("button", { name: "Resume" })).toHaveCount(0)
  await controls.getByRole("button", { name: "Replay from start" }).click()
  await controls.getByRole("button", { name: "Stop", exact: true }).click()
  await expect(status).toHaveText("Ready")
  await controls.getByRole("button", { name: "Play original" }).click()
  await expect(status).toHaveText("Finished")
  expect(await page.evaluate(() => window.contexts.length)).toBe(1)
})

test("invalid persisted settings, denied clipboard and failed offline rendering allow recovery", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "pipiu-playground",
      JSON.stringify({
        version: 1,
        edits: { bubble: { pitch: 10, volume: 1 }, success: { duration: 600 } },
      }),
    )
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("denied")) },
      configurable: true,
    })
  })
  await page.goto("/playground/?sound=bubble")
  await expect(page.getByRole("slider", { name: "Pitch" })).toHaveValue("1")
  await page.getByRole("combobox", { name: "Sound", exact: true }).selectOption("success")
  await expect(page.getByRole("slider", { name: "Duration" })).toHaveValue("600")
  const typeScript = page.getByRole("tab", { name: "TypeScript" })
  await page.getByRole("tab", { name: "JavaScript" }).press("ArrowRight")
  await expect(typeScript).toBeFocused()
  await page.getByRole("button", { name: "Copy code" }).click()
  await expect(page.getByText("Clipboard unavailable. Select and copy this code.")).toBeVisible()
  await expect(page.getByLabel("Code for manual copy")).toContainText('"duration": 600')
  await page.evaluate(() => {
    const prototype = OfflineAudioContext.prototype
    const render = prototype.startRendering
    prototype.startRendering = () => Promise.reject(new Error("render failed"))
    window.addEventListener(
      "restore-waveform",
      () => {
        prototype.startRendering = render
      },
      { once: true },
    )
  })
  await page.getByRole("slider", { name: "Pitch" }).press("End")
  await expect(page.getByText("Waveform unavailable.")).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event("restore-waveform")))
  await page.getByRole("button", { name: "Retry waveform" }).click()
  await expect(page.locator(".editor-wave path")).toBeVisible()
  await page.evaluate(() => {
    const Native = OfflineAudioContext
    window.OfflineAudioContext = class extends Native {
      startRendering() {
        return Promise.reject(new Error("render failed"))
      }
    }
    window.addEventListener(
      "restore-render",
      () => {
        window.OfflineAudioContext = Native
      },
      { once: true },
    )
  })
  await page.getByRole("slider", { name: "Duration" }).press("End")
  await page.getByRole("button", { name: "Download WAV", exact: true }).click()
  await expect(page.getByText("Couldn’t create the WAV. Try again.")).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event("restore-render")))
  const data = await wav(page, "Download WAV", "success")
  expect(data.readUInt32LE(40)).toBe(44100 * 2)
})

test("rapid edits cancel a pending download, coalesce waveform work and revoke the saved URL", async ({
  page,
}) => {
  await probe(page)
  await page.addInitScript(() => {
    const prototype = OfflineAudioContext.prototype
    const originalRender = prototype.startRendering
    const originalRevoke = URL.revokeObjectURL
    let count = 0
    prototype.startRendering = async function () {
      document.documentElement.dataset.offlineRenders = String(++count)
      if (count === 1) {
        await new Promise<void>((resolve) => {
          window.addEventListener("release-offline", () => resolve(), { once: true })
        })
      }
      return originalRender.call(this)
    }
    URL.revokeObjectURL = (url) => {
      document.documentElement.dataset.revoked = url
      originalRevoke(url)
    }
  })
  await page.goto("/playground/?sound=bubble")
  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })
  await page.getByText("Advanced", { exact: true }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  let downloads = 0
  page.on("download", () => downloads++)
  const root = page.locator("html")
  await page.getByRole("button", { name: "Download WAV", exact: true }).click()
  await expect(root).toHaveAttribute("data-offline-renders", "1")
  await expect(page.getByText("Preparing WAV…")).toBeVisible()
  const soundVolume = page.getByRole("slider", { name: "Sound volume" })
  await soundVolume.press("End")
  await soundVolume.press("ArrowLeft")
  await soundVolume.press("Home")
  await page.evaluate(() => window.dispatchEvent(new Event("release-offline")))
  const waveform = page.locator(".editor-wave path")
  await expect(waveform).toBeVisible()
  expect((await waveform.getAttribute("d"))?.match(/v3(?=M|$)/g)).toHaveLength(40)
  await expect(root).toHaveAttribute("data-offline-renders", "2")
  expect(downloads).toBe(0)
  const silence = await wav(page, "Download WAV", "bubble")
  expect(silence.subarray(44).every((byte) => byte === 0)).toBe(true)
  const prepared = page.getByRole("link", { name: "Save WAV" })
  const url = await prepared.getAttribute("href")
  expect(url).toMatch(/^blob:/)
  await expect(root).toHaveAttribute("data-offline-renders", "2")
  await soundVolume.press("ArrowRight")
  await expect(prepared).toHaveCount(0)
  await expect(root).toHaveAttribute("data-revoked", url!)
  expect(await page.evaluate(() => window.contexts.length)).toBe(0)
})
