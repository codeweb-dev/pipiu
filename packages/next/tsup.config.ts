import { defineConfig } from "tsup"

export default defineConfig({
  entry: {
    index: "src/index.tsx",
    navigation: "src/navigation.tsx",
  },
  outDir: "dist",
  platform: "neutral",
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["react", "react-dom", "next", "next/navigation", "@pipiu/core", "@pipiu/react"],
  banner: {
    js: '"use client";',
  },
})
