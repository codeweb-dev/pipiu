import { rmSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig } from "tsup"

export default defineConfig(() => {
  rmSync(resolve(import.meta.dirname, "dist"), { recursive: true, force: true })

  return [
    {
      entry: { index: "src/index.tsx" },
      outDir: "dist",
      platform: "neutral",
      format: ["esm"],
      dts: true,
      clean: false,
      treeshake: true,
      external: ["react"],
      banner: {
        js: '"use client";',
      },
    },
    {
      entry: { svg: "src/svg.ts" },
      outDir: "dist",
      platform: "neutral",
      format: ["esm"],
      dts: true,
      clean: false,
      treeshake: true,
    },
  ]
})
