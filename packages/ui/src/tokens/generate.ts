import base from "../../../../docs/foundations/tokens.json" with { type: "json" }
import components from "../../../../docs/components/component-tokens.json" with { type: "json" }

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())
const px = (value: number) => value + "px"

export function tokenCss() {
  const vars = new Map<string, string | number>()
  const layouts: string[] = []
  const reduced: string[] = []
  const { neutral, theme, motion } = base
  for (const [name, color] of Object.entries(neutral)) vars.set("neutral-" + name, color)
  for (const [role, light] of Object.entries(theme.light)) {
    const dark = theme.dark[role as keyof typeof theme.dark]
    if (!(light in neutral && dark in neutral)) throw new Error("Invalid color for " + role)
    vars.set("color-" + kebab(role), `light-dark(var(--neutral-${light}), var(--neutral-${dark}))`)
  }

  for (const [key, t] of Object.entries(base.type)) {
    const name = kebab(key)
    const fallback = key === "code" ? "ui-monospace,monospace" : "ui-rounded,system-ui,sans-serif"
    vars.set("font-" + name, `"${t.family}",${fallback}`)
    vars.set("text-" + name, t.size / 16 + "rem")
    vars.set("text-" + name + "--font-weight", t.weight)
    vars.set("text-" + name + "--line-height", t.lineHeight / t.size)
    vars.set("text-" + name + "--letter-spacing", t.letterSpacing / 16 + "rem")
  }
  for (const size of base.space) vars.set("space-" + size, px(size))
  for (const group of ["radius", "border", "icon"] as const) {
    for (const [key, value] of Object.entries(base[group]))
      vars.set(group + "-" + kebab(key), px(value))
  }
  vars.set("target", px(base.target))
  for (const [name, s] of Object.entries(base.elevation)) {
    vars.set(
      "shadow-" + name,
      `${[s.x, s.y, s.blur, s.spread].map(px).join(" ")} color-mix(in srgb, ${s.color} ${s.opacity * 100}%, transparent)`,
    )
  }
  for (const [name, grid] of Object.entries(base.layout)) {
    vars.set("breakpoint-" + name, px(grid.min))
    const props = Object.entries(grid).map(
      ([key, v]) => `--layout-${key}: ${key === "columns" ? v : px(v)};`,
    )
    layouts.push(`@media (min-width: ${px(grid.min)}) { :root { ${props.join(" ")} } }`)
  }
  for (const [key, value] of Object.entries(motion)) {
    const name = "motion-" + kebab(key)
    if (key === "easeOut") vars.set(name, `cubic-bezier(${motion.easeOut.join(", ")})`)
    else if (key === "spring") {
      for (const [part, v] of Object.entries(motion.spring)) vars.set(name + "-" + part, v)
    } else if (key === "pressScale") vars.set(name, motion.pressScale)
    else if (key === "lift") vars.set(name, px(motion.lift))
    else {
      vars.set(name, key === "waveform" ? "var(--cue-duration, 0ms)" : value + "ms")
      reduced.push(`--${name}: ${motion.reduced}ms;`)
    }
  }
  for (const [group, aliases] of Object.entries(components)) {
    for (const [key, path] of Object.entries(aliases)) {
      const ref = kebab(path.replace(/^theme\./, "color.").replace(".", "-"))
      if (!vars.has(ref)) throw new Error("Invalid component token " + path)
      vars.set(group + "-" + kebab(key), `var(--${ref})`)
    }
  }
  const declarations = Array.from(vars, ([key, v]) => `  --${key}: ${v};`)
  return [
    "@theme static {",
    "  --*: initial;",
    ...declarations,
    "}",
    ...layouts,
    `@media (prefers-reduced-motion: reduce) { :root { ${reduced.join(" ")} } }`,
  ].join("\n")
}
