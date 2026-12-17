import base from "./tokens.json" with { type: "json" }
import components from "./component-tokens.json" with { type: "json" }

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())
const px = (value: number) => value + "px"

export function tokenCss() {
  const vars = new Map<string, string | number>()
  const layouts: string[] = []
  const reduced: string[] = []
  const { neutral, color, motion } = base
  for (const [name, color] of Object.entries(neutral)) vars.set("neutral-" + name, color)
  for (const [role, key] of Object.entries(color)) {
    if (!(key in neutral)) throw new Error("Invalid color for " + role)
    vars.set("color-" + kebab(role), `var(--neutral-${key})`)
  }

  for (const [key, t] of Object.entries(base.type)) {
    const name = kebab(key)
    const fallback =
      key === "code"
        ? '"Geist Mono Fallback",ui-monospace,monospace'
        : '"Geist Fallback",system-ui,sans-serif'
    vars.set("font-" + name, `"${t.family}",${fallback}`)
    vars.set("text-" + name, t.size / 16 + "rem")
    vars.set("text-" + name + "--font-weight", t.weight)
    vars.set("text-" + name + "--line-height", t.lineHeight / t.size)
    vars.set(
      "text-" + name + "--letter-spacing",
      t.letterSpacing === 0 ? "normal" : t.letterSpacing / 16 + "rem",
    )
  }
  for (const size of base.space) vars.set("space-" + size, px(size))
  for (const group of ["radius", "border", "icon"] as const) {
    for (const [key, value] of Object.entries(base[group]))
      vars.set(group + "-" + kebab(key), px(value))
  }
  vars.set("target", px(base.target))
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
  vars.set("motion-spring-ease", "cubic-bezier(0.34, 1.56, 0.64, 1)")
  reduced.push("--motion-spring-ease: linear;")
  for (const [group, aliases] of Object.entries(components)) {
    for (const [key, path] of Object.entries(aliases)) {
      const ref = kebab(path.replace(".", "-"))
      if (!vars.has(ref)) throw new Error("Invalid component token " + path)
      vars.set(group + "-" + kebab(key), `var(--${ref})`)
    }
  }
  const shadcn: Record<string, string> = {
    "font-sans": '"Geist", "Geist Fallback", system-ui, sans-serif',
    "font-mono": '"Geist Mono", "Geist Mono Fallback", ui-monospace, monospace',
    "color-foreground": "var(--neutral-n100)",
    "color-card": "var(--neutral-n1100)",
    "color-card-foreground": "var(--neutral-n100)",
    "color-popover": "var(--neutral-n1100)",
    "color-popover-foreground": "var(--neutral-n100)",
    "color-primary": "var(--neutral-n100)",
    "color-primary-foreground": "var(--neutral-n1100)",
    "color-secondary": "var(--neutral-n1000)",
    "color-secondary-foreground": "var(--neutral-n100)",
    "color-muted": "var(--neutral-n1000)",
    "color-muted-foreground": "var(--neutral-n500)",
    "color-accent": "var(--neutral-n1000)",
    "color-accent-foreground": "var(--neutral-n100)",
    "color-destructive": "var(--neutral-n100)",
    "color-destructive-foreground": "var(--neutral-n1100)",
    "color-input": "var(--neutral-n900)",
    "color-ring": "var(--neutral-n0)",
  }
  for (const [key, value] of Object.entries(shadcn)) vars.set(key, value)
  const declarations = Array.from(vars, ([key, v]) => `  --${key}: ${v};`)
  return [
    "@theme static {",
    ...declarations,
    "}",
    ...layouts,
    `@media (prefers-reduced-motion: reduce) { :root { ${reduced.join(" ")} } }`,
  ].join("\n")
}
