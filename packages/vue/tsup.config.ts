import { defineConfig } from "tsup"

export default defineConfig({
  entry: ["src/index.ts"],
  outDir: "dist",
  platform: "neutral",
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["vue", "@pipiu/core"],
})
