import { defineConfig } from "tsup"

export default defineConfig({
  entry: {
    index: "src/index.ts",
    plugin: "src/plugin-entry.ts",
  },
  outDir: "dist",
  platform: "neutral",
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["vue", "nuxt", "#app", "@pipiu/core"],
})
