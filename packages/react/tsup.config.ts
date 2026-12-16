import { defineConfig } from "tsup"

export default defineConfig({
  entry: ["src/index.tsx"],
  outDir: "dist",
  platform: "neutral",
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["react", "react-dom", "pipiu"],
  banner: {
    js: '"use client";',
  },
})
