import { defineConfig } from "tsup"

export default defineConfig([
  {
    entry: { index: "src/index.tsx" },
    outDir: "dist",
    platform: "neutral",
    format: ["esm"],
    dts: true,
    clean: true,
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
])
