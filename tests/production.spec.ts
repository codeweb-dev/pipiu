import { expect, test } from "@playwright/test"
import { probe } from "./audio-probe"
import { catalog } from "../packages/core/src"
import waveforms from "../apps/web/lib/waveforms.json" with { type: "json" }

test("sampler uses real sound, shares gain and stops on navigation", async ({ page }) => {
  await probe(page)
  await page.goto("/")
  const pads = page.getByRole("group", { name: "Sound sampler" })
  await expect(pads.getByRole("button")).toHaveCount(6)
  expect(await page.evaluate(() => window.contexts.length)).toBe(0)
  await pads.getByRole("button", { name: "Play Success" }).press("Enter")
  await expect(page.locator(".integration pre")).toContainText('await pipiu.play("success")')
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          if (!window.analyser) return 0
          const data = new Float32Array(2048)
          window.analyser.getFloatTimeDomainData(data)
          return Math.max(...data.map(Math.abs))
        }),
      { intervals: [10, 20, 30] },
    )
    .toBeGreaterThan(0.003)
  await expect(page.locator(".selection [role=status]")).toHaveText("Finished")
  await expect(pads.getByRole("button", { name: "Replay Success" })).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  const gain = page.getByRole("slider", { name: "Preview volume" })
  await expect(gain).toHaveValue("40")
  await gain.press("End")
  await expect(gain).toHaveValue("100")
  await pads.getByRole("button", { name: "Replay Success" }).click()
  await expect.poll(() => page.evaluate(() => window.master.gain.value)).toBeCloseTo(1)
  await pads.getByRole("button", { name: /Play Send/i }).click()
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Sounds" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sound library")
  await expect(page.locator(".card[data-state=playing]")).toHaveCount(0)
  expect(await page.evaluate(() => window.contexts.length)).toBe(1)
  await expect(gain).toHaveValue("100")
  const mute = page.getByRole("button", { name: "Mute previews" })
  await mute.click()
  await page.getByRole("button", { name: "Play Bubble" }).click()
  await expect(page.locator("#preview-bubble")).toHaveText("Preview muted")
  await page.reload()
  await expect(mute).toHaveAttribute("aria-pressed", "true")
  await expect(gain).toHaveValue("100")
  await mute.click()
  expect(await page.evaluate(() => window.contexts.length)).toBe(0)
})

test("catalog data, search, category, layouts, empty reset and preset links", async ({ page }) => {
  await page.goto("/sounds/")
  const cards = page.getByRole("article")
  await expect(cards).toHaveCount(24)
  const paths = await page
    .locator(".card .wave path")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("d")))
  expect(new Set(paths).size).toBe(24)
  for (const [index, sound] of catalog.entries()) {
    expect(paths[index]?.match(/M/g)).toHaveLength(waveforms[sound.id].bars.length)
    await expect(cards.nth(index)).toContainText(sound.name)
    await expect(cards.nth(index)).toContainText(sound.defaults.duration + " ms")
  }
  const boxes = await cards
    .first()
    .locator(".actions :is(a, button)")
    .evaluateAll((controls) =>
      controls.map((control) => {
        const { left, right } = control.getBoundingClientRect()
        return { left, right }
      }),
    )
  expect(boxes[0]!.right).toBeLessThanOrEqual(boxes[1]!.left)
  expect(boxes[1]!.right).toBeLessThanOrEqual(boxes[2]!.left)
  const search = page.getByRole("searchbox", { name: "Search sounds" })
  await search.fill("TOGGLE-ON")
  await expect(cards).toHaveCount(1)
  await expect(cards.first()).toContainText("Toggle On")
  await page.locator("fieldset").getByText("Feedback (4)", { exact: true }).click()
  await expect(page.getByText("0 sounds", { exact: true })).toBeVisible()
  await expect(page.getByRole("heading", { name: "No matching sounds" })).toBeVisible()
  await page.getByRole("button", { name: "Clear filters" }).click()
  await expect(search).toBeFocused()
  await expect(cards).toHaveCount(24)
  await page.getByRole("button", { name: "List layout" }).click()
  await expect(page.locator(".sound-grid")).toHaveClass(/list/)
  await page.getByRole("button", { name: "Grid layout" }).press("Space")
  await expect(page.locator(".sound-grid")).not.toHaveClass(/list/)
  await search.fill("communication")
  await expect(cards).toHaveCount(4)
  await page.getByRole("link", { name: "Customize Send" }).click()
  await expect(page).toHaveURL(/\/playground\/\?sound=send/)
  await expect(page.getByRole("combobox", { name: "Sound" })).toHaveValue("send")
  await expect(page.getByRole("button", { name: "Download WAV" })).toBeEnabled()
  await page.getByRole("link", { name: /Back to sounds/ }).click()
  await expect(page.getByRole("link", { name: "Customize Send" })).toBeFocused()
  await page.goto("/playground/?sound=unknown")
  await expect(page.getByText("That sound isn’t in the library. Showing Bubble.")).toBeVisible()
})

test("rapid replay, replacement and unexpected suspension use one real context", async ({
  page,
}) => {
  await probe(page)
  await page.goto("/sounds/")
  const success = page.locator("#success button.play")
  const bubble = page.locator("#bubble button.play")
  await success.click()
  await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>("#success button.play")?.click()
    document.querySelector<HTMLButtonElement>("#success button.play")?.click()
    document.querySelector<HTMLButtonElement>("#bubble button.play")?.click()
  })
  await expect(page.locator("#preview-bubble")).toHaveText("Finished")
  expect(await page.locator("#preview-success").textContent()).toBe("")
  await success.click()
  await page.evaluate(async () => {
    await window.contexts[0]?.suspend()
  })
  await expect(page.locator("#preview-success")).toHaveText(/interrupted/)
  await bubble.click()
  await expect(page.locator("#preview-bubble")).toHaveText("Finished")
  expect(await page.evaluate(() => window.contexts.length)).toBe(1)
})

test("blocked initialization recovers on another gesture and unavailable audio leaves discovery usable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Native = AudioContext
    let blocked = true
    window.AudioContext = class extends Native {
      constructor(options?: AudioContextOptions) {
        if (blocked) {
          blocked = false
          throw new DOMException("Permission denied", "NotAllowedError")
        }
        super(options)
      }
    }
  })
  await page.goto("/")
  const bubble = page.getByRole("button", { name: "Play Bubble" })
  await bubble.click()
  await expect(page.locator(".selection [role=status]")).toHaveText(/blocked/)
  await bubble.click()
  await expect(page.locator(".selection [role=status]")).toHaveText("Finished")
  await page.reload()
  await page.evaluate(() => {
    Object.defineProperty(window, "AudioContext", { value: undefined })
  })
  await bubble.click()
  await expect(page.locator(".selection [role=status]")).toHaveText(
    "Web Audio is unavailable in this browser.",
  )
  await page.getByRole("link", { name: /Browse sounds/ }).click()
  await expect(page.getByRole("article")).toHaveCount(24)
})

test("clipboard feedback, manual recovery, keyboard tabs and mobile menu", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem("copied-test")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text: string) {
          if (attempts++ === 0) throw new DOMException("Permission denied", "NotAllowedError")
          localStorage.setItem("copied-test", text)
        },
      },
    })
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  const menu = page.getByText("Menu", { exact: true })
  await menu.press("Enter")
  const docs = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Docs" })
  await expect(docs).toBeVisible()
  await docs.press("Escape")
  await expect(menu).toBeFocused()
  await expect(docs).toBeHidden()
  await menu.press("Space")
  await docs.click()
  const js = page.getByRole("tab", { name: "JavaScript" })
  await js.press("End")
  const react = page.getByRole("tab", { name: "React" })
  await expect(react).toBeFocused()
  await expect(react).toHaveAttribute("aria-selected", "true")
  const copy = page.getByRole("button", { name: "Copy code" })
  await copy.click()
  const text = await page.getByRole("tabpanel").locator("pre").textContent()
  await expect(page.getByLabel("Code for manual copy")).toHaveText(text!)
  await copy.press("Enter")
  await expect(page.getByText("Copied to clipboard.")).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem("copied-test"))).toBe(text)
  await react.press("Home")
  await expect(js).toBeFocused()
  await expect(page.getByText("Copied to clipboard.")).toBeHidden()
})

test("theme and preview preferences survive reload and invalid values recover", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("pipiu-theme") === null) localStorage.setItem("pipiu-theme", "garbage")
    localStorage.setItem("pipiu-preview", JSON.stringify({ volume: 8, muted: "false" }))
  })
  await page.goto("/")
  const theme = page.getByRole("button", { name: "Dark mode" })
  await expect(theme).toHaveAttribute("aria-pressed", "false")
  await expect(page.getByRole("slider")).toHaveValue("40")
  await expect(page.getByRole("button", { name: "Mute previews" })).toHaveAttribute(
    "aria-pressed",
    "false",
  )
  await theme.click()
  await page.reload()
  await expect(theme).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
})

test("all routes fit the requested widths and enlarged root text in both themes", async ({
  page,
}) => {
  test.setTimeout(60_000)
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
    for (const route of ["/", "/sounds/", "/playground/", "/docs/"]) {
      await page.goto(route, { waitUntil: "domcontentloaded", timeout: 15_000 })
      await page.locator("main h1").waitFor()
      await expect(page.locator("body")).toHaveCSS("font-family", /Nunito/)
      for (const size of [100, 200]) {
        await page.locator("html").evaluate((root, size) => {
          root.style.fontSize = size + "%"
        }, size)
        for (const width of [320, 390, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 900 })
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            `${route} ${colorScheme} ${size}% @ ${width}`,
          ).toBe(width)
        }
      }
    }
  }
})

test("production waveform cache matches offline recipe samples in Chromium", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Chromium authors the quantized cache. Existing catalog tests exercise every engine.",
  )
  await page.goto("http://127.0.0.1:4174/catalog.html")
  const measured = await page.evaluate(async (path) => {
    const { catalog, measure }: typeof import("../tools/audio/catalog") = await import(path)
    const entries = []
    for (const { id } of catalog) {
      const { bars, peak } = await measure(id, {}, 44100)
      entries.push([
        id,
        {
          bars: bars.flatMap((bar, index) =>
            index % 2 === 0 ? [Math.round((Math.max(bar, bars[index + 1]!) / peak) * 100)] : [],
          ),
          peak: Number(peak.toFixed(6)),
        },
      ])
    }
    return Object.fromEntries(entries)
  }, "/dist/catalog.js")
  expect(measured).toEqual(waveforms)
})

test("copies the selected preset using the actual clipboard in Chromium", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Playwright can grant clipboard read permission in Chromium.",
  )
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/sounds/")
  await page.getByRole("button", { name: "Copy Toggle On code" }).click()
  await expect(page.locator("#toggle-on").getByText("Copied to clipboard.")).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'await pipiu.play("toggle-on")',
  )
})
