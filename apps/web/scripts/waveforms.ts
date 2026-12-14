import { writeFileSync } from "node:fs"
import { chromium } from "@playwright/test"
import { format, resolveConfig } from "prettier"
import type { SoundId } from "../../../packages/core/src"

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.goto("http://127.0.0.1:4174/catalog.html")
  const peaks = await page.evaluate(async (path) => {
    const { catalog, measure }: typeof import("../../../tools/audio/catalog") = await import(path)
    if (catalog.length !== 24) throw new Error("Expected 24 production presets")
    const data: Partial<Record<SoundId, { bars: number[]; peak: number }>> = {}
    for (const { id } of catalog) {
      const { peak, bars } = await measure(id, {}, 44100)
      if (
        !Number.isFinite(peak) ||
        peak <= 0 ||
        bars.length !== 80 ||
        !bars.every(Number.isFinite)
      ) {
        throw new Error("Invalid waveform for " + id)
      }
      data[id] = {
        bars: bars.flatMap((bar, index) =>
          index % 2 === 0 ? [Math.round((Math.max(bar, bars[index + 1]!) / peak) * 100)] : [],
        ),
        peak: Number(peak.toFixed(6)),
      }
    }
    return data
  }, "/dist/catalog.js")
  const output = new URL("../lib/waveforms.json", import.meta.url)
  const config = await resolveConfig(output.pathname)
  writeFileSync(output, await format(JSON.stringify(peaks), { ...config, parser: "json" }))
} finally {
  await browser.close()
}
