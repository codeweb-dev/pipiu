import { expect, test } from "vitest"
import tokens from "../../../docs/foundations/tokens.json"
import { tokenCss } from "../src/tokens/generate"

test("colors and component aliases resolve in the generated stylesheet", () => {
  const css = tokenCss()
  expect(css).toContain("--color-background: var(--neutral-n1100)")
  expect(css).not.toContain("light-dark(")
  for (const [role, style] of Object.entries(tokens.type)) {
    expect(style.family).toBe(role === "code" ? "IBM Plex Mono" : "Google Sans Flex")
    expect([400, 500, 600]).toContain(style.weight)
  }
  expect(css).not.toContain("undefined")
  for (const [, name] of css.matchAll(/var\(--([\w-]+)\)/g))
    expect(css).toContain("--" + name + ":")
  expect(css).toContain("--action-radius: var(--radius-full)")
  expect(css).toContain("--card-radius: var(--radius-xl)")
  expect(css).toContain("--player-playhead: var(--color-waveform-active)")
  expect(css).toContain("--range-track: var(--space-4)")
  expect(css).toContain(`--text-h1: ${tokens.type.h1.size / 16}rem`)
  expect(css).toContain(`--motion-hover: ${tokens.motion.hover}ms`)
})
