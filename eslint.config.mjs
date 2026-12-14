import js from "@eslint/js"
import next from "@next/eslint-plugin-next"
import hooks from "eslint-plugin-react-hooks"
import { defineConfig, globalIgnores } from "eslint/config"
import ts from "typescript-eslint"

export default defineConfig(
  globalIgnores([
    "docs/**",
    "**/.next/**",
    "**/out/**",
    "**/dist/**",
    "**/next-env.d.ts",
    "coverage/**",
    "test-results/**",
    "playwright-report/**",
    ".pnpm-store/**",
  ]),
  js.configs.recommended,
  { files: ["**/*.{ts,tsx}"], extends: [ts.configs.recommended] },
  { files: ["**/*.tsx", "**/hooks/**/*.ts"], extends: [hooks.configs.flat.recommended] },
  {
    files: ["apps/web/**/*.tsx"],
    extends: [next.configs["core-web-vitals"]],
    settings: { next: { rootDir: "apps/web/" } },
  },
)
