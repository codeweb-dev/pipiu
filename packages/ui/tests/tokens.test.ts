import { expect, test } from "vitest"
import tokens from "../../../docs/foundations/tokens.json"
import { tokenCss } from "../src/tokens/generate"

test("both themes and the component aliases resolve in the generated stylesheet", () => {
  const css = tokenCss()
  expect(Object.keys(tokens.theme.dark).sort()).toEqual(Object.keys(tokens.theme.light).sort())
  expect(css).not.toContain("undefined")
  for (const [, name] of css.matchAll(/var\(--([\w-]+)\)/g))
    expect(css).toContain("--" + name + ":")
  expect(css).toContain("--card-radius: var(--radius-xl)")
  expect(css).toContain("--player-playhead: var(--color-waveform-active)")
  expect(css).toContain("--range-track: var(--space-4)")
  expect(css).toContain(`--text-h1: ${tokens.type.h1.size / 16}rem`)
  expect(css).toContain(`--motion-hover: ${tokens.motion.hover}ms`)
})
