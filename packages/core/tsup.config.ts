import { defineConfig } from "tsup"

const soundIds = [
  "click",
  "tap",
  "hover",
  "pop",
  "success",
  "error",
  "warning",
  "complete",
  "open",
  "close",
  "back",
  "swipe",
  "toggle-on",
  "toggle-off",
  "select",
  "deselect",
  "sparkle",
  "bubble",
  "heart",
  "achievement",
  "notification",
  "send",
  "receive",
  "message",
] as const

const soundEntries = Object.fromEntries(
  soundIds.map((id) => [`sounds/${id}`, `src/sounds/${id}.ts`]),
)

export default defineConfig([
  {
    entry: {
      index: "src/index.ts",
      "sounds/index": "src/sounds/index.ts",
    },
    outDir: "dist",
    platform: "neutral",
    format: ["esm"],
    dts: true,
    splitting: true,
    treeshake: true,
    clean: true,
  },
  {
    entry: soundEntries,
    outDir: "dist",
    platform: "neutral",
    format: ["esm"],
    dts: true,
    splitting: true,
    treeshake: true,
    clean: false,
  },
  {
    entry: {
      pipiu: "src/browser.ts",
    },
    outDir: "dist/browser",
    platform: "browser",
    format: ["esm"],
    outExtension: () => ({ js: ".mjs" }),
    bundle: true,
    splitting: false,
    minify: true,
    dts: false,
  },
  {
    entry: {
      pipiu: "src/browser.ts",
    },
    outDir: "dist/browser",
    platform: "browser",
    format: ["iife"],
    globalName: "Pipiu",
    outExtension: () => ({ js: ".global.js" }),
    bundle: true,
    splitting: false,
    minify: true,
    dts: false,
  },
])
