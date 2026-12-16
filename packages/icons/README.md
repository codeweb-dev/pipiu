# `@pipiu/icons`

24 bold, rounded, monochrome animated SVG icons designed for the Pipiu UI sound library. Works with or without Pipiu audio, as animated React components, or as framework-independent static/CSS-animated SVGs.

## Workspace usage

> Note: Packages in this monorepo are marked `"private": true` prior to public npm release.

- Import React components from `@pipiu/icons`.
- Import framework-independent SVG strings and timing helpers from `@pipiu/icons/svg` (zero React dependency).
- Import `@pipiu/icons/styles.css` for the 24 GPU-composited animations and `prefers-reduced-motion` support.

```tsx
import { useState } from "react"
import { SoundIcon } from "@pipiu/icons"
import "@pipiu/icons/styles.css"

export function Example() {
  const [playId, setPlayId] = useState(0)
  return (
    <button type="button" onClick={() => setPlayId((n) => n + 1)}>
      <SoundIcon id="bubble" playId={playId} width={24} height={24} />
    </button>
  )
}
```
