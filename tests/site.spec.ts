import { expect, test } from "@playwright/test"
import { readFileSync } from "node:fs"
import tokens from "../docs/foundations/tokens.json" with { type: "json" }
const { layout, border } = tokens

test("static deep links work with local fonts and no audio", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("request", (req) => {
    if (new URL(req.url()).hostname !== "127.0.0.1") errors.push(req.url())
  })
  await page.addInitScript(() => {
    for (const key of ["AudioContext", "webkitAudioContext", "OfflineAudioContext"]) {
      Object.defineProperty(window, key, {
        get() {
          throw new Error("Unexpected audio access")
        },
      })
    }
  })
  for (const [route, heading] of Object.entries({
    "/": "Little sounds.",
    "/sounds": "Sound library",
    "/playground": "Playground",
    "/docs": "Documentation",
  })) {
    expect((await page.goto(route))?.status()).toBe(200)
    await expect(page.getByRole("heading", { level: 1 })).toContainText(heading)
    await expect(page.locator('[aria-current="page"]')).toHaveCount(1)
    await expect(page.locator("body")).toHaveCSS("font-family", /Google Sans Flex/)
    await expect(page.locator("h1")).toHaveCSS("font-weight", "600")
    await expect(page.locator("header button").first()).toHaveCSS("font-family", /Google Sans Flex/)
    const code = page.locator("main code").first()
    if (await code.count()) await expect(code).toHaveCSS("font-family", /IBM Plex Mono/)
    expect(
      await page.evaluate(async () => {
        await document.fonts.load('14px "IBM Plex Mono"')
        await document.fonts.ready
        return Array.from(document.fonts).filter((face) => face.status === "loaded").length
      }),
    ).toBe(2)
  }
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/404.html")
  await expect(page.locator("main h1")).toHaveText("Page not found")
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)")
  expect(errors).toEqual([])
})

test("light appearance and focus survive a dark system preference", async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })
  await page.addInitScript(() => localStorage.setItem("pipiu-theme", "dark"))
  await page.goto("/")
  await expect(page.getByRole("button", { name: "Dark mode" })).toHaveCount(0)
  const toggle = page.getByRole("button", { name: "Mute previews" })
  for (const image of await page.locator("img").all()) {
    await expect(image).toHaveJSProperty("complete", true)
    expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  }
  await expect(toggle).toHaveCSS("transition-duration", "0s")
  const bubble = page.getByRole("button", { name: "Play Bubble" })
  await bubble.hover()
  await expect(bubble).toHaveCSS("transform", "none")
  await expect(bubble).toHaveCSS("font-weight", "500")
  await expect(page.locator(".integration h2").first()).toHaveCSS("font-weight", "600")
  const macWebKit = process.platform === "darwin" && browserName === "webkit"
  await page.keyboard.press(macWebKit ? "Alt+Tab" : "Tab")
  await expect(page.getByText("Skip to content")).toBeFocused()
  await toggle.focus()
  await expect(toggle).toHaveCSS("outline-width", border.focus + "px")
  await expect(toggle).toHaveCSS("outline-offset", border.focusOffset + "px")
  await page.keyboard.press("Space")
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)")
  await expect(page.locator('img[src="/branding/wordmark.svg"]')).toBeVisible()
  await expect(page.locator('img[src="/mascot/happy.svg"]')).toBeVisible()
  await page.getByRole("link", { name: "Sounds", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sound library")
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)")
})

test("layout tracks the approved grid", async ({ page }) => {
  await page.goto("/")
  for (const [width, grid] of [
    [320, layout.mobile],
    [768, layout.tablet],
    [1024, layout.desktop],
    [1440, layout.wide],
  ] as const) {
    await page.setViewportSize({ width, height: 800 })
    await expect(page.locator("main")).toHaveCSS(
      "width",
      Math.min(grid.max, width - 2 * grid.margin) + "px",
    )
    await expect(page.locator(".pads")).toHaveCSS(
      "width",
      Math.min(grid.reading, grid.max, width - 2 * grid.margin) + "px",
    )
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test("all approved SVGs decode unchanged and fonts retain their notices", async ({
  page,
  request,
}) => {
  await page.goto("/")
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/branding/favicon.svg")
  for (const [folder, files] of Object.entries({
    branding: ["wordmark", "profile", "lockup", "favicon"],
    mascot: ["happy", "listening", "success"],
  })) {
    for (const name of files) {
      const path = `/${folder}/${name}.svg`
      const svg = await request.get(path)
      expect(await svg.text()).toBe(readFileSync("docs/foundations/brand/" + name + ".svg", "utf8"))
      await page.evaluate(async (src) => {
        const image = new Image()
        image.src = src
        await image.decode()
      }, path)
    }
  }
  for (const font of ["GoogleSansFlex", "IBMPlexMono"]) {
    for (const suffix of [".woff2", "-OFL.txt"]) {
      const file = font + suffix
      expect(await (await request.get("/fonts/" + file)).body()).toEqual(
        readFileSync("docs/components/fonts/" + file),
      )
    }
  }
})
