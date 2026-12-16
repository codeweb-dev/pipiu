# Pipiu Animated Icons (`@pipiu/icons`)

Complete reference for Pipiu’s 24 bold, rounded, monochrome animated SVG icons implemented in `packages/icons`.

## 1. Design Guidelines

- **Grid & Viewport:** Every icon is authored on a `32×32` `viewBox="0 0 32 32"` with `overflow="visible"` so spring overshoots never clip.
- **Geometry:** Bold, rounded, filled silhouettes using `currentColor`. Negative-space cutouts use `fillRule="evenodd"` or scoped SVG `<mask>` elements (`toggle-on` and `message`).
- **Monochrome Surface Rule:** Animate the icon geometry itself—never invert or flash the tile/button background during playback.
- **Compositor-Only Motion:** Keyframes animate exclusively `transform` and `opacity` with `transform-box: view-box` and explicit `transform-origin` coordinates.
- **Reduced Motion:** All animations and transitions yield automatically under `@media (prefers-reduced-motion: reduce)`.

---

## 2. Dependencies & Exports

`@pipiu/icons` has **zero runtime dependencies**. React (`^18.0.0 || ^19.0.0`) is an optional peer dependency only required if you import JSX components from `@pipiu/icons`.

| Entry Point               | Purpose                                                                  | Framework Requirement                   |
| ------------------------- | ------------------------------------------------------------------------ | --------------------------------------- |
| `@pipiu/icons`            | `<SoundIcon />`, all 24 named icon components, timing & SVG helpers      | React 18 / 19                           |
| `@pipiu/icons/svg`        | `soundIconSvgs`, `renderSoundIconSvg()`, `getSoundIconDuration()`        | None (vanilla JS, Vue, Nuxt, HTML, SSR) |
| `@pipiu/icons/styles.css` | All 24 CSS `@keyframes`, fallback easing variables, reduced-motion guard | Standard CSS                            |

---

## 3. Timing, Easing & Sound Synchronization

Each icon maps the cue’s audio duration plus a natural visual settling tail into the CSS custom property `--pi-dur`:

```ts
visualDuration = Math.max(
  minVisualMs,
  Math.round((audioDurationMs ?? defaultAudioDuration) + tailMs),
)
```

- **Standard easing (`--motion-ease-out`):** `cubic-bezier(0.22, 1, 0.36, 1)`
- **Spring easing (`--motion-spring-ease`):** `cubic-bezier(0.34, 1.56, 0.64, 1)`
- **Error shake easing:** `cubic-bezier(0.36, 0.07, 0.19, 0.97)`

| ID             | Name         | Category      | Audio Default | `minVisualMs` | `tailMs` | Default `--pi-dur` |
| -------------- | ------------ | ------------- | ------------- | ------------- | -------- | ------------------ |
| `click`        | Click        | Interaction   | 65 ms         | 260 ms        | +140 ms  | 260 ms             |
| `tap`          | Tap          | Interaction   | 85 ms         | 280 ms        | +140 ms  | 280 ms             |
| `hover`        | Hover        | Interaction   | 50 ms         | 250 ms        | +140 ms  | 250 ms             |
| `pop`          | Pop          | Interaction   | 110 ms        | 340 ms        | +160 ms  | 340 ms             |
| `success`      | Success      | Feedback      | 260 ms        | 420 ms        | +160 ms  | 420 ms             |
| `error`        | Error        | Feedback      | 190 ms        | 340 ms        | +150 ms  | 340 ms             |
| `warning`      | Warning      | Feedback      | 210 ms        | 380 ms        | +170 ms  | 380 ms             |
| `complete`     | Complete     | Feedback      | 340 ms        | 480 ms        | +140 ms  | 480 ms             |
| `open`         | Open         | Navigation    | 155 ms        | 360 ms        | +175 ms  | 360 ms             |
| `close`        | Close        | Navigation    | 135 ms        | 320 ms        | +165 ms  | 320 ms             |
| `back`         | Back         | Navigation    | 125 ms        | 310 ms        | +165 ms  | 310 ms             |
| `swipe`        | Swipe        | Navigation    | 145 ms        | 340 ms        | +170 ms  | 340 ms             |
| `toggle-on`    | Toggle On    | Controls      | 105 ms        | 300 ms        | +155 ms  | 300 ms             |
| `toggle-off`   | Toggle Off   | Controls      | 100 ms        | 290 ms        | +155 ms  | 290 ms             |
| `select`       | Select       | Controls      | 90 ms         | 300 ms        | +160 ms  | 300 ms             |
| `deselect`     | Deselect     | Controls      | 80 ms         | 270 ms        | +150 ms  | 270 ms             |
| `sparkle`      | Sparkle      | Delight       | 310 ms        | 460 ms        | +150 ms  | 460 ms             |
| `bubble`       | Bubble       | Delight       | 150 ms        | 380 ms        | +185 ms  | 380 ms             |
| `heart`        | Heart        | Delight       | 245 ms        | 400 ms        | +155 ms  | 400 ms             |
| `achievement`  | Achievement  | Delight       | 460 ms        | 580 ms        | +120 ms  | 580 ms             |
| `notification` | Notification | Communication | 275 ms        | 460 ms        | +185 ms  | 460 ms             |
| `send`         | Send         | Communication | 165 ms        | 380 ms        | +185 ms  | 380 ms             |
| `receive`      | Receive      | Communication | 180 ms        | 380 ms        | +180 ms  | 380 ms             |
| `message`      | Message      | Communication | 220 ms        | 380 ms        | +160 ms  | 380 ms             |

---

## 4. Usage Examples

### React (with Pipiu sound)

```tsx
import { useState } from "react"
import { SoundIcon } from "@pipiu/icons"
import "@pipiu/icons/styles.css"
import { useSound } from "@pipiu/react"

export function SoundLikeButton() {
  const [playId, setPlayId] = useState(0)
  const { play } = useSound("heart", { duration: 280 })

  return (
    <button
      type="button"
      onClick={(event) => {
        setPlayId((n) => n + 1)
        void play(undefined, event.nativeEvent)
      }}
    >
      <SoundIcon id="heart" playId={playId} duration={280} width={20} height={20} />
      <span>Like</span>
    </button>
  )
}
```

### React (without sound or as static icon)

```tsx
import { useState } from "react"
import { SoundIcon } from "@pipiu/icons"
import "@pipiu/icons/styles.css"

// Animated on state change without audio
export function VisualOnlyIcon() {
  const [playId, setPlayId] = useState(0)
  return (
    <button type="button" onClick={() => setPlayId((n) => n + 1)}>
      <SoundIcon id="sparkle" playId={playId} width={20} height={20} />
    </button>
  )
}

// Static icon (never animates)
export function StaticIcon() {
  return (
    <SoundIcon id="notification" animated={false} title="Notifications" width={20} height={20} />
  )
}
```

### Vanilla HTML / CSS / JavaScript (no React required)

```html
<link rel="stylesheet" href="./styles.css" />

<button id="pop-btn" type="button" aria-label="Trigger pop">
  <span id="pop-icon"></span>
  <span>Pop</span>
</button>

<script type="module">
  import { renderSoundIconSvg } from "@pipiu/icons/svg"

  const slot = document.getElementById("pop-icon")
  slot.innerHTML = renderSoundIconSvg("pop", { size: 22 })

  document.getElementById("pop-btn").addEventListener("click", () => {
    const svg = slot.querySelector("svg")
    if (!svg) return
    svg.removeAttribute("data-animate")
    void svg.getBoundingClientRect() // Restart CSS keyframe cleanly
    svg.setAttribute("data-animate", "true")
  })
</script>
```

---

## 5. Customization

- **Color:** Set CSS `color` on the icon or parent element (`fill: currentColor`).
- **Size:** Pass `width` / `height` or CSS `width` / `height` (e.g. Tailwind `size-5`, `size-6`).
- **Duration sync:** Pass `duration` in milliseconds to `<SoundIcon duration={...} />` or `renderSoundIconSvg(id, { duration })` so `--pi-dur` tracks custom Playground or runtime durations.
- **Static rendering:** Pass `animated={false}` (React or `renderSoundIconSvg`) or omit `data-animate="true"`.
- **Accessibility:** Leave `title` omitted when paired with visible button text (`aria-hidden="true"`). Provide `title="..."` when used standalone as a semantic graphic (`role="img"` + `<title>`).

---

## 6. Transferring to External Websites

1. **Workspace / package import:** Import `@pipiu/icons` (or `@pipiu/icons/svg`) and `@pipiu/icons/styles.css`.
2. **Zero-dependency manual copy:** Copy `packages/icons/src/styles.css` into your project CSS and copy any SVG block from Section 7 below (or call `renderSoundIconSvg()` to emit static HTML with unique mask IDs if you embed multiple `toggle-on` or `message` icons on the same page).
3. Toggle `data-animate="true"` on the `<svg>` element (or re-mount with a new key) whenever you want the animation to play.

---

## 7. All 24 Icons & SVG Source Code

### Interaction

#### `click` — Click

- **Category:** Interaction
- **Default audio duration:** 65 ms
- **Timing config:** `minVisualMs: 260`, `tailMs: 140` -> default `--pi-dur: 260ms`
- **Animation:** Quick cursor compression (`scale(0.84, 0.88)`) followed by spring rebound (`--motion-spring-ease`) and a staggered 3-pill radial burst (`pi-click-burst`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="click" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:260ms"><g class="pi-click-body" style="transform-origin:11px 10px"><path d="M 8.4 6.2 C 8.4 4.8 9.9 4.1 11.1 4.9 L 25.1 14.3 C 26.5 15.2 26.2 17.4 24.5 17.8 L 18.6 19.3 L 21.7 24.7 C 22.3 25.8 21.9 27.1 20.8 27.6 C 19.7 28.2 18.4 27.8 17.8 26.7 L 14.7 21.2 L 10.8 25.3 C 9.7 26.4 7.8 25.7 7.8 24.1 Z" /></g><g class="pi-click-burst" style="transform-origin:8.5px 6px"><rect x="4" y="3.5" width="3.6" height="2" rx="1" transform="rotate(-140 5.8 4.5)" /><rect x="7" y="1" width="3.6" height="2" rx="1" transform="rotate(-92 8.8 2)" /><rect x="1" y="7.5" width="3.6" height="2" rx="1" transform="rotate(174 2.8 8.5)" /></g></svg>
```

#### `tap` — Tap

- **Category:** Interaction
- **Default audio duration:** 85 ms
- **Timing config:** `minVisualMs: 280`, `tailMs: 140` -> default `--pi-dur: 280ms`
- **Animation:** Downward finger press (`translateY(2.2px)`) paired with concentric tap-ring expansion (`scale(1.22)`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="tap" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:280ms"><g transform="translate(0.7 0.2)"><g class="pi-tap-ring" style="transform-origin:13px 10.4px"><path d="M 8.09 13.84 A 6 6 0 1 1 17.91 13.84 A 1 1 0 0 1 16.28 12.7 A 4 4 0 1 0 9.72 12.7 A 1 1 0 0 1 8.09 13.84 Z" /></g><g class="pi-tap-hand" style="transform-origin:16px 20px"><path d="M 10.9 19 L 10.9 10.4 A 2.1 2.1 0 0 1 15.1 10.4 L 15.1 15.6 C 15.6 14.5 17.8 14.5 18.3 15.8 C 18.9 14.9 21 15.1 21.4 16.5 C 22.1 15.8 24.4 16.5 24.4 18.4 L 24.4 21.4 C 24.4 24.9 21.6 27.4 17.6 27.4 L 15 27.4 C 12.2 27.4 10.2 26 8.7 23.9 L 6.6 21 C 5.7 19.7 6.2 18 7.6 17.4 C 8.8 16.9 10.1 17.5 10.9 19 Z" /></g></g></svg>
```

#### `hover` — Hover

- **Category:** Interaction
- **Default audio duration:** 50 ms
- **Timing config:** `minVisualMs: 250`, `tailMs: 140` -> default `--pi-dur: 250ms`
- **Animation:** Subtle upward hover lift (`translateY(-1.6px)`) with gentle radial touch-ray expansion.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="hover" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:250ms"><g transform="translate(0.7 0.4) rotate(-28 16 16)"><g class="pi-hover-rays" style="transform-origin:13px 10.6px"><rect x="5.8" y="9.75" width="3.2" height="1.7" rx="0.85" /><rect x="7.44" y="5.79" width="3.2" height="1.7" rx="0.85" transform="rotate(45 9.04 6.64)" /><rect x="11.4" y="4.15" width="3.2" height="1.7" rx="0.85" transform="rotate(90 13 5)" /><rect x="15.36" y="5.79" width="3.2" height="1.7" rx="0.85" transform="rotate(135 16.96 6.64)" /><rect x="17" y="9.75" width="3.2" height="1.7" rx="0.85" /></g><g class="pi-hover-hand" style="transform-origin:16px 20px"><path d="M 10.9 18.2 L 10.9 10.6 A 2.1 2.1 0 0 1 15.1 10.6 L 15.1 14.4 C 15.6 13.1 17.8 13.1 18.3 14.6 C 18.9 13.6 21 13.8 21.4 15.4 C 22.1 14.6 24.4 15.4 24.4 17.5 L 24.4 21 C 24.4 24.6 21.6 27.2 17.6 27.2 L 15 27.2 C 12.2 27.2 10.2 25.8 8.7 23.6 L 6.6 20.6 C 5.7 19.3 6.2 17.5 7.6 16.9 C 8.8 16.4 10.1 16.9 10.9 18.2 Z" /></g></g></svg>
```

#### `pop` — Pop

- **Category:** Interaction
- **Default audio duration:** 110 ms
- **Timing config:** `minVisualMs: 340`, `tailMs: 160` -> default `--pi-dur: 340ms`
- **Animation:** Anticipation squash, elastic party-popper expansion (`scale(1.18, 0.9)`), launching confetti (`pi-pop-confetti`) and two staggered sparkles.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="pop" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:340ms"><g class="pi-pop-cone" style="transform-origin:10px 22px"><path d="M 5.4 24.4 L 10.2 11.5 C 10.7 10.2 12.4 9.9 13.4 10.9 L 21.1 18.6 C 22.1 19.6 21.8 21.3 20.5 21.8 L 7.6 26.6 C 6 27.2 4.8 26 5.4 24.4 Z" /></g><g class="pi-pop-confetti" style="transform-origin:20px 12px"><circle cx="17.5" cy="7.2" r="2.1" /><circle cx="25.2" cy="14.6" r="2.1" /><rect x="20.4" y="8" width="4.8" height="2.4" rx="1.2" transform="rotate(-42 22.8 9.2)" /></g><path class="pi-sparkle pi-pop-s1" d="M 24.5 2.4 Q 24.5 5.8 27.9 5.8 Q 24.5 5.8 24.5 9.2 Q 24.5 5.8 21.1 5.8 Q 24.5 5.8 24.5 2.4 Z" style="transform-origin:24.5px 5.8px" /><path class="pi-sparkle pi-pop-s2" d="M 26.8 17.599999999999998 Q 26.8 20.2 29.400000000000002 20.2 Q 26.8 20.2 26.8 22.8 Q 26.8 20.2 24.2 20.2 Q 26.8 20.2 26.8 17.599999999999998 Z" style="transform-origin:26.8px 20.2px" /></svg>
```

### Feedback

#### `success` — Success

- **Category:** Feedback
- **Default audio duration:** 260 ms
- **Timing config:** `minVisualMs: 420`, `tailMs: 160` -> default `--pi-dur: 420ms`
- **Animation:** Two-beat badge squash-and-lift locked to the two ascending notes, finishing with two staggered sparkles.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="success" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:420ms"><g class="pi-success-badge" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 16 4 C 22.6 4 28 9.4 28 16 C 28 22.6 22.6 28 16 28 C 9.4 28 4 22.6 4 16 C 4 9.4 9.4 4 16 4 Z M 22.2 12.1 C 21.6 11.5 20.6 11.5 20 12.1 L 14.5 17.6 L 12 15.1 C 11.4 14.5 10.4 14.5 9.8 15.1 C 9.2 15.7 9.2 16.7 9.8 17.3 L 13.4 20.9 C 14 21.5 15 21.5 15.6 20.9 L 22.2 14.3 C 22.8 13.7 22.8 12.7 22.2 12.1 Z" /></g><path class="pi-sparkle pi-success-s1" d="M 26.5 2.1 Q 26.5 5.5 29.9 5.5 Q 26.5 5.5 26.5 8.9 Q 26.5 5.5 23.1 5.5 Q 26.5 5.5 26.5 2.1 Z" style="transform-origin:26.5px 5.5px" /><path class="pi-sparkle pi-success-s2" d="M 5.5 22.9 Q 5.5 25.5 8.1 25.5 Q 5.5 25.5 5.5 28.1 Q 5.5 25.5 2.9 25.5 Q 5.5 25.5 5.5 22.9 Z" style="transform-origin:5.5px 25.5px" /></svg>
```

#### `error` — Error

- **Category:** Feedback
- **Default audio duration:** 190 ms
- **Timing config:** `minVisualMs: 340`, `tailMs: 150` -> default `--pi-dur: 340ms`
- **Animation:** Crisp damped horizontal shake (`translateX(-3.2px)` to `2.8px`) matching the two falling knocks.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="error" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:340ms"><g class="pi-error-body" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 16 4 C 22.6 4 28 9.4 28 16 C 28 22.6 22.6 28 16 28 C 9.4 28 4 22.6 4 16 C 4 9.4 9.4 4 16 4 Z M 18.9 11.1 L 16 14 L 13.1 11.1 C 12.5 10.5 11.5 10.5 10.9 11.1 C 10.3 11.7 10.3 12.7 10.9 13.3 L 13.8 16.2 L 10.9 19.1 C 10.3 19.7 10.3 20.7 10.9 21.3 C 11.5 21.9 12.5 21.9 13.1 21.3 L 16 18.4 L 18.9 21.3 C 19.5 21.9 20.5 21.9 21.1 21.3 C 21.7 20.7 21.7 19.7 21.1 19.1 L 18.2 16.2 L 21.1 13.3 C 21.7 12.7 21.7 11.7 21.1 11.1 C 20.5 10.5 19.5 10.5 18.9 11.1 Z" /></g></svg>
```

#### `warning` — Warning

- **Category:** Feedback
- **Default audio duration:** 210 ms
- **Timing config:** `minVisualMs: 380`, `tailMs: 170` -> default `--pi-dur: 380ms`
- **Animation:** Two balanced pendulum wobbles (`-8deg` / `+8deg`) anchored at the triangle base.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="warning" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:380ms"><g class="pi-warning-body" style="transform-origin:16px 25px"><path fill-rule="evenodd" d="M 13.4 6.2 C 14.6 4.1 17.4 4.1 18.6 6.2 L 27.6 22.2 C 28.8 24.3 27.3 26.8 24.9 26.8 L 7.1 26.8 C 4.7 26.8 3.2 24.3 4.4 22.2 Z M 16 10.8 C 15.1 10.8 14.4 11.5 14.4 12.4 L 14.6 17.4 C 14.6 18.2 15.2 18.8 16 18.8 C 16.8 18.8 17.4 18.2 17.4 17.4 L 17.6 12.4 C 17.6 11.5 16.9 10.8 16 10.8 Z M 16 20.5 C 15.1 20.5 14.4 21.2 14.4 22.1 C 14.4 23 15.1 23.7 16 23.7 C 16.9 23.7 17.6 23 17.6 22.1 C 17.6 21.2 16.9 20.5 16 20.5 Z" /></g></svg>
```

#### `complete` — Complete

- **Category:** Feedback
- **Default audio duration:** 340 ms
- **Timing config:** `minVisualMs: 480`, `tailMs: 140` -> default `--pi-dur: 480ms`
- **Animation:** Two staggered checkmark arcs (`pi-complete-1`, `pi-complete-2`) rising sequentially with two sparkles.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="complete" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:480ms"><g class="pi-complete-1" style="transform-origin:12px 17px"><path d="M 4.49 18.41 A 2 2 0 0 1 7.31 15.59 L 10.08 18.36 L 17.1 9 A 2 2 0 0 1 20.3 11.4 L 11.9 22.6 A 2 2 0 0 1 8.89 22.81 Z" /></g><g class="pi-complete-2" style="transform-origin:21.9px 15.8px"><path d="M 16.1 20.2 L 24.5 9 A 2 2 0 0 1 27.7 11.4 L 19.3 22.6 A 2 2 0 0 1 16.1 20.2 Z" /></g><path class="pi-sparkle pi-complete-s1" d="M 25.8 3 Q 25.8 6.2 29 6.2 Q 25.8 6.2 25.8 9.4 Q 25.8 6.2 22.6 6.2 Q 25.8 6.2 25.8 3 Z" style="transform-origin:25.8px 6.2px" /><path class="pi-sparkle pi-complete-s2" d="M 7.2 6.199999999999999 Q 7.2 8.6 9.6 8.6 Q 7.2 8.6 7.2 11 Q 7.2 8.6 4.800000000000001 8.6 Q 7.2 8.6 7.2 6.199999999999999 Z" style="transform-origin:7.2px 8.6px" /></svg>
```

### Navigation

#### `open` — Open

- **Category:** Navigation
- **Default audio duration:** 155 ms
- **Timing config:** `minVisualMs: 360`, `tailMs: 175` -> default `--pi-dur: 360ms`
- **Animation:** Folder back-plate lift, emerging inner sheet (`translateY(-3.5px)`), and skewed front flap opening (`skewX(-12deg)`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="open" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:360ms"><g class="pi-open-back" style="transform-origin:16px 22px"><path d="M 4 9.5 C 4 7.6 5.6 6 7.5 6 L 12.4 6 C 13.4 6 14.3 6.5 14.9 7.3 L 16.1 9 L 24.5 9 C 26.4 9 28 10.6 28 12.5 L 28 14 L 4 14 Z" /></g><g class="pi-open-sheet" style="transform-origin:16px 14px"><rect x="7" y="10.2" width="18" height="7" rx="2.5" /></g><g class="pi-open-flap" style="transform-origin:6px 24px"><path d="M 4.4 15.2 C 4.6 13.6 6 12.5 7.6 12.5 L 26.6 12.5 C 28.4 12.5 29.8 14.1 29.5 15.9 L 28 23.8 C 27.7 25.4 26.3 26.5 24.7 26.5 L 6.8 26.5 C 4.9 26.5 3.4 24.8 3.7 22.9 Z" /></g></svg>
```

#### `close` — Close

- **Category:** Navigation
- **Default audio duration:** 135 ms
- **Timing config:** `minVisualMs: 320`, `tailMs: 165` -> default `--pi-dur: 320ms`
- **Animation:** Front folder flap rises slightly then tucks shut with a cushioned vertical squash.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="close" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:320ms"><g class="pi-close-back" style="transform-origin:16px 20px"><path d="M 4 9.5 C 4 7.6 5.6 6 7.5 6 L 12.4 6 C 13.4 6 14.3 6.5 14.9 7.3 L 16.1 9 L 24.5 9 C 26.4 9 28 10.6 28 12.5 L 28 13.5 L 4 13.5 Z" /></g><g class="pi-close-flap" style="transform-origin:16px 24px"><path fill-rule="evenodd" d="M 4 13.5 C 4 11.8 5.4 10.5 7.1 10.5 L 24.9 10.5 C 26.6 10.5 28 11.8 28 13.5 L 28 23 C 28 24.9 26.4 26.5 24.5 26.5 L 7.5 26.5 C 5.6 26.5 4 24.9 4 23 Z M 13.2 15.5 C 12.4 15.5 11.7 16.2 11.7 17 C 11.7 17.8 12.4 18.5 13.2 18.5 L 18.8 18.5 C 19.6 18.5 20.3 17.8 20.3 17 C 20.3 16.2 19.6 15.5 18.8 15.5 Z" /></g></svg>
```

#### `back` — Back

- **Category:** Navigation
- **Default audio duration:** 125 ms
- **Timing config:** `minVisualMs: 310`, `tailMs: 165` -> default `--pi-dur: 310ms`
- **Animation:** Brief right lead-in anticipation (`translateX(2px)`) followed by a decisive leftward pull (`translateX(-4.5px)`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="back" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:310ms"><g class="pi-back-body" style="transform-origin:16px 16px"><path d="M 4.9 14.1 L 12.6 7.3 C 14.1 6 16.4 7.1 16.4 9.1 L 16.4 12.5 L 24.8 12.5 C 26.6 12.5 28 13.9 28 15.7 L 28 16.3 C 28 18.1 26.6 19.5 24.8 19.5 L 16.4 19.5 L 16.4 22.9 C 16.4 24.9 14.1 26 12.6 24.7 L 4.9 17.9 C 3.8 16.9 3.8 15.1 4.9 14.1 Z" /></g></svg>
```

#### `swipe` — Swipe

- **Category:** Navigation
- **Default audio duration:** 145 ms
- **Timing config:** `minVisualMs: 340`, `tailMs: 170` -> default `--pi-dur: 340ms`
- **Animation:** Left anticipation then rapid horizontal sweep (`translateX(4.8px) skewX(-8deg)`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="swipe" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:340ms"><g class="pi-swipe-body" style="transform-origin:16px 16px"><path d="M 27.1 14.1 L 19.4 7.3 C 17.9 6 15.6 7.1 15.6 9.1 L 15.6 12.5 L 7.2 12.5 C 5.4 12.5 4 13.9 4 15.7 L 4 16.3 C 4 18.1 5.4 19.5 7.2 19.5 L 15.6 19.5 L 15.6 22.9 C 15.6 24.9 17.9 26 19.4 24.7 L 27.1 17.9 C 28.2 16.9 28.2 15.1 27.1 14.1 Z" /></g></svg>
```

### Controls

#### `toggle-on` — Toggle On

- **Category:** Controls
- **Default audio duration:** 105 ms
- **Timing config:** `minVisualMs: 300`, `tailMs: 155` -> default `--pi-dur: 300ms`
- **Animation:** Mask-cutout thumb slides briskly right (`translateX(-9px)` -> `0`) with subtle pill tilt.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="toggle-on" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:300ms"><g class="pi-toggle-on-body" style="transform-origin:16px 16px"><defs><mask id="pipiu-toggle-on-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><rect x="0" y="0" width="32" height="32" fill="white" /><circle class="pi-toggle-on-thumb" cx="20.5" cy="16" r="4.8" fill="black" style="transform-origin:20.5px 16px" /></mask></defs><rect x="3" y="7.5" width="26" height="17" rx="8.5" mask="url(#pipiu-toggle-on-mask)" /></g></svg>
```

#### `toggle-off` — Toggle Off

- **Category:** Controls
- **Default audio duration:** 100 ms
- **Timing config:** `minVisualMs: 290`, `tailMs: 155` -> default `--pi-dur: 290ms`
- **Animation:** Inner thumb slides briskly left (`translateX(9px)` -> `0`) with a soft downward settle.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="toggle-off" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:290ms"><g class="pi-toggle-off-body" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 11.5 7.5 L 20.5 7.5 C 25.2 7.5 29 11.3 29 16 C 29 20.7 25.2 24.5 20.5 24.5 L 11.5 24.5 C 6.8 24.5 3 20.7 3 16 C 3 11.3 6.8 7.5 11.5 7.5 Z M 11.5 10.9 C 8.7 10.9 6.4 13.2 6.4 16 C 6.4 18.8 8.7 21.1 11.5 21.1 L 20.5 21.1 C 23.3 21.1 25.6 18.8 25.6 16 C 25.6 13.2 23.3 10.9 20.5 10.9 Z" /><circle class="pi-toggle-off-thumb" cx="11.5" cy="16" r="3.4" style="transform-origin:11.5px 16px" /></g></svg>
```

#### `select` — Select

- **Category:** Controls
- **Default audio duration:** 90 ms
- **Timing config:** `minVisualMs: 300`, `tailMs: 160` -> default `--pi-dur: 300ms`
- **Animation:** Crisp press-in followed by upward lift (`translateY(-2.2px)`) and a top-right sparkle.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="select" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:300ms"><g class="pi-select-body" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 10 4.5 L 22 4.5 C 25 4.5 27.5 7 27.5 10 L 27.5 22 C 27.5 25 25 27.5 22 27.5 L 10 27.5 C 7 27.5 4.5 25 4.5 22 L 4.5 10 C 4.5 7 7 4.5 10 4.5 Z M 22.1 12.1 C 21.5 11.5 20.5 11.5 19.9 12.1 L 14.5 17.5 L 12.1 15.1 C 11.5 14.5 10.5 14.5 9.9 15.1 C 9.3 15.7 9.3 16.7 9.9 17.3 L 13.4 20.8 C 14 21.4 15 21.4 15.6 20.8 L 22.1 14.3 C 22.7 13.7 22.7 12.7 22.1 12.1 Z" /></g><path class="pi-sparkle pi-select-s1" d="M 26.2 2.8 Q 26.2 5.8 29.2 5.8 Q 26.2 5.8 26.2 8.8 Q 26.2 5.8 23.2 5.8 Q 26.2 5.8 26.2 2.8 Z" style="transform-origin:26.2px 5.8px" /></svg>
```

#### `deselect` — Deselect

- **Category:** Controls
- **Default audio duration:** 80 ms
- **Timing config:** `minVisualMs: 270`, `tailMs: 150` -> default `--pi-dur: 270ms`
- **Animation:** Gentle receding step-back (`scale(0.88)`) and calm settle.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="deselect" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:270ms"><g class="pi-deselect-body" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 10 4.5 L 22 4.5 C 25 4.5 27.5 7 27.5 10 L 27.5 22 C 27.5 25 25 27.5 22 27.5 L 10 27.5 C 7 27.5 4.5 25 4.5 22 L 4.5 10 C 4.5 7 7 4.5 10 4.5 Z M 10.5 8.1 C 9.2 8.1 8.1 9.2 8.1 10.5 L 8.1 21.5 C 8.1 22.8 9.2 23.9 10.5 23.9 L 21.5 23.9 C 22.8 23.9 23.9 22.8 23.9 21.5 L 23.9 10.5 C 23.9 9.2 22.8 8.1 21.5 8.1 Z" /></g></svg>
```

### Delight

#### `sparkle` — Sparkle

- **Category:** Delight
- **Default audio duration:** 310 ms
- **Timing config:** `minVisualMs: 460`, `tailMs: 150` -> default `--pi-dur: 460ms`
- **Animation:** Three four-point bold sparkles twinkling sequentially (`pi-sparkle-1`, `pi-sparkle-2`, `pi-sparkle-3`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="sparkle" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:460ms"><g class="pi-sparkle-1" style="transform-origin:12.2px 17.2px"><path d="M 10.93 8.51 Q 12.2 4.69 13.47 8.51 C 15.27 13.91 15.49 14.13 20.89 15.93 Q 24.71 17.2 20.89 18.47 C 15.49 20.27 15.27 20.49 13.47 25.89 Q 12.2 29.71 10.93 25.89 C 9.13 20.49 8.91 20.27 3.51 18.47 Q -0.31 17.2 3.51 15.93 C 8.91 14.13 9.13 13.91 10.93 8.51 Z" /></g><g class="pi-sparkle-2" style="transform-origin:23.6px 8.4px"><path d="M 22.88 3.48 Q 23.6 1.32 24.32 3.48 C 25.34 6.54 25.46 6.66 28.52 7.68 Q 30.68 8.4 28.52 9.12 C 25.46 10.14 25.34 10.26 24.32 13.32 Q 23.6 15.48 22.88 13.32 C 21.86 10.26 21.74 10.14 18.68 9.12 Q 16.52 8.4 18.68 7.68 C 21.74 6.66 21.86 6.54 22.88 3.48 Z" /></g><g class="pi-sparkle-3" style="transform-origin:23.8px 22.8px"><path d="M 23.27 19.19 Q 23.8 17.61 24.33 19.19 C 25.08 21.44 25.16 21.52 27.41 22.27 Q 28.99 22.8 27.41 23.33 C 25.16 24.08 25.08 24.16 24.33 26.41 Q 23.8 27.99 23.27 26.41 C 22.52 24.16 22.44 24.08 20.19 23.33 Q 18.61 22.8 20.19 22.27 C 22.44 21.52 22.52 21.44 23.27 19.19 Z" /></g></svg>
```

#### `bubble` — Bubble

- **Category:** Delight
- **Default audio duration:** 150 ms
- **Timing config:** `minVisualMs: 380`, `tailMs: 185` -> default `--pi-dur: 380ms`
- **Animation:** Wobbly droplet squash-and-stretch rising upward (`translateY(-3.2px)`) alongside two floating smaller bubbles.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="bubble" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:380ms"><g class="pi-bubble-main" style="transform-origin:14px 18px"><path fill-rule="evenodd" d="M 14 9 C 19 9 23 13 23 18 C 23 23 19 27 14 27 C 9 27 5 23 5 18 C 5 13 9 9 14 9 Z M 10.4 13.4 C 9.2 14.3 8.6 15.6 8.7 16.9 C 8.8 17.6 9.5 18.1 10.2 17.8 C 10.9 17.5 11.1 16.7 11.3 16.1 C 11.6 15.2 12.2 14.6 13 14.2 C 13.6 13.9 13.9 13.1 13.5 12.5 C 13 11.8 11.6 12.4 10.4 13.4 Z" /></g><g class="pi-bubble-s1" style="transform-origin:24.2px 9.6px"><circle cx="24.2" cy="9.6" r="4.2" /></g><g class="pi-bubble-s2" style="transform-origin:14.2px 6px"><circle cx="14.2" cy="6" r="2.6" /></g></svg>
```

#### `heart` — Heart

- **Category:** Delight
- **Default audio duration:** 245 ms
- **Timing config:** `minVisualMs: 400`, `tailMs: 155` -> default `--pi-dur: 400ms`
- **Animation:** Two-beat lub-dub heartbeat expansion synced at 0% and 36% with twin sparkles.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="heart" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:400ms"><g class="pi-heart-body" style="transform-origin:16px 17px"><path d="M 16 26.8 C 15.2 26.8 14.4 26.5 13.7 26 C 8.2 21.8 4.2 18 4.2 12.5 C 4.2 8.7 7.2 5.8 10.8 5.8 C 13.1 5.8 14.9 6.9 16 8.6 C 17.1 6.9 18.9 5.8 21.2 5.8 C 24.8 5.8 27.8 8.7 27.8 12.5 C 27.8 18 23.8 21.8 18.3 26 C 17.6 26.5 16.8 26.8 16 26.8 Z" /></g><path class="pi-sparkle pi-heart-s1" d="M 6.2 3.4000000000000004 Q 6.2 6.2 9 6.2 Q 6.2 6.2 6.2 9 Q 6.2 6.2 3.4000000000000004 6.2 Q 6.2 6.2 6.2 3.4000000000000004 Z" style="transform-origin:6.2px 6.2px" /><path class="pi-sparkle pi-heart-s2" d="M 26 3.6000000000000005 Q 26 6.4 28.8 6.4 Q 26 6.4 26 9.2 Q 26 6.4 23.2 6.4 Q 26 6.4 26 3.6000000000000005 Z" style="transform-origin:26px 6.4px" /></svg>
```

#### `achievement` — Achievement

- **Category:** Delight
- **Default audio duration:** 460 ms
- **Timing config:** `minVisualMs: 580`, `tailMs: 120` -> default `--pi-dur: 580ms`
- **Animation:** Trophy squash, rising celebratory tilt (`translateY(-4px) rotate(5deg)`), and three staggered crown sparkles.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="achievement" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:580ms"><g class="pi-trophy-body" style="transform-origin:16px 27px"><path fill-rule="evenodd" d="M 10 5.2 L 22 5.2 C 22.9 5.2 23.6 5.9 23.6 6.8 L 23.6 7.4 L 25.4 7.4 C 27.2 7.4 28.6 8.8 28.6 10.6 L 28.6 12 C 28.6 14.8 26.4 17 23.6 17 L 22.8 17 C 21.9 19.4 20 21.1 17.8 21.7 L 17.8 23.8 L 20.6 23.8 C 21.6 23.8 22.4 24.6 22.4 25.6 C 22.4 26.6 21.6 27.4 20.6 27.4 L 11.4 27.4 C 10.4 27.4 9.6 26.6 9.6 25.6 C 9.6 24.6 10.4 23.8 11.4 23.8 L 14.2 23.8 L 14.2 21.7 C 12 21.1 10.1 19.4 9.2 17 L 8.4 17 C 5.6 17 3.4 14.8 3.4 12 L 3.4 10.6 C 3.4 8.8 4.8 7.4 6.6 7.4 L 8.4 7.4 L 8.4 6.8 C 8.4 5.9 9.1 5.2 10 5.2 Z M 6.4 10.4 L 6.4 12 C 6.4 13.2 7.2 14.2 8.4 14.4 L 8.4 10 L 6.8 10 C 6.6 10 6.4 10.2 6.4 10.4 Z M 23.6 10 L 23.6 14.4 C 24.8 14.2 25.6 13.2 25.6 12 L 25.6 10.4 C 25.6 10.2 25.4 10 25.2 10 Z" /></g><path class="pi-sparkle pi-trophy-s1" d="M 5.4 2.8 Q 5.4 5.6 8.2 5.6 Q 5.4 5.6 5.4 8.399999999999999 Q 5.4 5.6 2.6000000000000005 5.6 Q 5.4 5.6 5.4 2.8 Z" style="transform-origin:5.4px 5.6px" /><path class="pi-sparkle pi-trophy-s2" d="M 26.6 2.2 Q 26.6 5.4 29.8 5.4 Q 26.6 5.4 26.6 8.600000000000001 Q 26.6 5.4 23.400000000000002 5.4 Q 26.6 5.4 26.6 2.2 Z" style="transform-origin:26.6px 5.4px" /><path class="pi-sparkle pi-trophy-s3" d="M 16 0.10000000000000009 Q 16 2.4 18.3 2.4 Q 16 2.4 16 4.699999999999999 Q 16 2.4 13.7 2.4 Q 16 2.4 16 0.10000000000000009 Z" style="transform-origin:16px 2.4px" /></svg>
```

### Communication

#### `notification` — Notification

- **Category:** Communication
- **Default audio duration:** 275 ms
- **Timing config:** `minVisualMs: 460`, `tailMs: 185` -> default `--pi-dur: 460ms`
- **Animation:** Bell dome swings (`-16deg` -> `+14deg` -> `0`) while the clapper lags horizontally (`pi-bell-clapper`) with twin chime sparkles.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="notification" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:460ms"><g class="pi-bell-clapper" style="transform-origin:16px 24.5px"><path d="M 12.6 24 C 13 26.2 14.4 27.6 16 27.6 C 17.6 27.6 19 26.2 19.4 24 Z" /></g><g class="pi-bell-dome" style="transform-origin:16px 6px"><path d="M 16 3.5 C 17.1 3.5 18 4.4 18 5.5 L 18 6 C 22 6.8 24.8 10.3 24.8 14.5 L 24.8 18.2 L 26.8 20.4 C 27.8 21.5 27 23.2 25.5 23.2 L 6.5 23.2 C 5 23.2 4.2 21.5 5.2 20.4 L 7.2 18.2 L 7.2 14.5 C 7.2 10.3 10 6.8 14 6 L 14 5.5 C 14 4.4 14.9 3.5 16 3.5 Z" /></g><path class="pi-sparkle pi-bell-s1" d="M 5.2 6.199999999999999 Q 5.2 8.6 7.6 8.6 Q 5.2 8.6 5.2 11 Q 5.2 8.6 2.8000000000000003 8.6 Q 5.2 8.6 5.2 6.199999999999999 Z" style="transform-origin:5.2px 8.6px" /><path class="pi-sparkle pi-bell-s2" d="M 26.8 6.199999999999999 Q 26.8 8.6 29.2 8.6 Q 26.8 8.6 26.8 11 Q 26.8 8.6 24.400000000000002 8.6 Q 26.8 8.6 26.8 6.199999999999999 Z" style="transform-origin:26.8px 8.6px" /></svg>
```

#### `send` — Send

- **Category:** Communication
- **Default audio duration:** 165 ms
- **Timing config:** `minVisualMs: 380`, `tailMs: 185` -> default `--pi-dur: 380ms`
- **Animation:** Paper plane pulls back then launches up-right (`translate(4.5px, -4.5px)`) trailing two air pills (`pi-send-trail`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="send" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:380ms"><g class="pi-send-trail" style="transform-origin:7px 25px"><rect x="2.6" y="21.5" width="5.5" height="2.4" rx="1.2" transform="rotate(-45 5.35 22.7)" /><rect x="6.6" y="25.5" width="5.5" height="2.4" rx="1.2" transform="rotate(-45 9.35 26.7)" /></g><g class="pi-send-plane" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 27.2 4.8 C 28.2 5.4 28.6 6.6 28.2 7.8 L 21.6 26.4 C 21 28.1 18.7 28.2 17.9 26.6 L 14.6 19.8 L 19.8 13.6 C 20.3 13 20.2 12.1 19.6 11.7 C 19 11.2 18.2 11.3 17.7 11.9 L 12.1 17.4 L 5.4 14.1 C 3.8 13.3 3.9 11 5.6 10.4 L 24.2 3.8 C 25.4 3.4 26.4 4.2 27.2 4.8 Z" /></g></svg>
```

#### `receive` — Receive

- **Category:** Communication
- **Default audio duration:** 180 ms
- **Timing config:** `minVisualMs: 380`, `tailMs: 180` -> default `--pi-dur: 380ms`
- **Animation:** Drop descends from above (`translateY(-4px)` -> `2.2px`) and lands softly in the cushioned tray (`pi-receive-tray`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="receive" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:380ms"><g class="pi-receive-tray" style="transform-origin:16px 24px"><path d="M 5.6 17.5 C 6.6 17.5 7.4 18.3 7.4 19.3 L 7.4 21.4 C 7.4 22.1 8 22.6 8.7 22.6 L 23.3 22.6 C 24 22.6 24.6 22.1 24.6 21.4 L 24.6 19.3 C 24.6 18.3 25.4 17.5 26.4 17.5 C 27.4 17.5 28.2 18.3 28.2 19.3 L 28.2 22.4 C 28.2 25.2 26 27.4 23.2 27.4 L 8.8 27.4 C 6 27.4 3.8 25.2 3.8 22.4 L 3.8 19.3 C 3.8 18.3 4.6 17.5 5.6 17.5 Z" /></g><g class="pi-receive-drop" style="transform-origin:16px 14px"><path d="M 16 4 C 17.5 4 18.7 5.2 18.7 6.7 L 18.7 12.5 L 21.3 12.5 C 23 12.5 23.9 14.5 22.7 15.8 L 17.4 21.2 C 16.6 22 15.4 22 14.6 21.2 L 9.3 15.8 C 8.1 14.5 9 12.5 10.7 12.5 L 13.3 12.5 L 13.3 6.7 C 13.3 5.2 14.5 4 16 4 Z" /></g></svg>
```

#### `message` — Message

- **Category:** Communication
- **Default audio duration:** 220 ms
- **Timing config:** `minVisualMs: 380`, `tailMs: 160` -> default `--pi-dur: 380ms`
- **Animation:** Two-step speech bubble bounce synced to both notes while three masked typing dots wave sequentially.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" overflow="visible" focusable="false" data-icon="message" aria-hidden="true" class="pipiu-sound-icon" style="--pi-dur:380ms"><g class="pi-msg-body" style="transform-origin:8px 25px"><defs><mask id="pipiu-message-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><rect x="0" y="0" width="32" height="32" fill="white" /><circle class="pi-msg-dot-1" cx="10.8" cy="15" r="1.9" fill="black" style="transform-origin:10.8px 15px" /><circle class="pi-msg-dot-2" cx="16" cy="15" r="1.9" fill="black" style="transform-origin:16px 15px" /><circle class="pi-msg-dot-3" cx="21.2" cy="15" r="1.9" fill="black" style="transform-origin:21.2px 15px" /></mask></defs><path mask="url(#pipiu-message-mask)" d="M 10.5 5.2 L 21.5 5.2 C 25.4 5.2 28.5 8.3 28.5 12.2 L 28.5 17.8 C 28.5 21.7 25.4 24.8 21.5 24.8 L 12.3 24.8 L 7.6 27.6 C 6.2 28.4 4.5 27.3 4.8 25.7 L 5.5 22.8 C 4.2 21.4 3.5 19.7 3.5 17.8 L 3.5 12.2 C 3.5 8.3 6.6 5.2 10.5 5.2 Z" /></g></svg>
```

---

## 8. Complete CSS Animation Definitions (`packages/icons/src/styles.css`)

```css
/* Standalone animated icon styles with fallback motion tokens for external projects. */
:root {
  --motion-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --motion-spring-ease: cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pipiu-sound-icon {
  display: block;
  flex: none;
  overflow: visible;
  fill: currentColor;
}

.pipiu-sound-icon g,
.pipiu-sound-icon path,
.pipiu-sound-icon circle,
.pipiu-sound-icon rect {
  transform-box: view-box;
}

.pipiu-sound-icon .pi-sparkle,
.pipiu-sound-icon .pi-click-burst,
.pipiu-sound-icon .pi-send-trail {
  opacity: 0;
  pointer-events: none;
}

@media (prefers-reduced-motion: no-preference) {
  .pipiu-sound-icon[data-animate="true"] g,
  .pipiu-sound-icon[data-animate="true"] path,
  .pipiu-sound-icon[data-animate="true"] circle {
    animation-duration: var(--pi-dur, 320ms);
    animation-fill-mode: both;
    animation-timing-function: var(--motion-ease-out);
  }

  /* 1. Click — quick compression and spring rebound + radial burst */
  .pipiu-sound-icon[data-animate="true"][data-icon="click"] .pi-click-body {
    animation-name: pi-click-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="click"] .pi-click-burst {
    animation-name: pi-click-burst;
  }
  @keyframes pi-click-body {
    0% {
      transform: scale(1);
    }
    22% {
      transform: translate(1px, 1.8px) scale(0.84, 0.88);
    }
    56% {
      transform: translate(-0.6px, -0.8px) scale(1.09, 0.95);
    }
    80% {
      transform: scale(0.98, 1.02);
    }
    100% {
      transform: scale(1);
    }
  }
  @keyframes pi-click-burst {
    0%,
    10% {
      opacity: 0;
      transform: scale(0.45);
    }
    30% {
      opacity: 0.95;
      transform: scale(1.1);
    }
    72% {
      opacity: 0;
      transform: scale(1.3);
    }
    100% {
      opacity: 0;
      transform: scale(1.3);
    }
  }

  /* 2. Tap — gentle downward press and soft upward bounce */
  .pipiu-sound-icon[data-animate="true"][data-icon="tap"] .pi-tap-hand {
    animation-name: pi-tap-hand;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="tap"] .pi-tap-ring {
    animation-name: pi-tap-ring;
  }
  @keyframes pi-tap-hand {
    0% {
      transform: translateY(0) scale(1);
    }
    24% {
      transform: translateY(2.2px) scale(1.05, 0.92);
    }
    58% {
      transform: translateY(-1.8px) scale(0.96, 1.05);
    }
    82% {
      transform: translateY(0.4px) scale(1.01, 0.99);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }
  @keyframes pi-tap-ring {
    0% {
      opacity: 0.9;
      transform: scale(1);
    }
    28% {
      opacity: 1;
      transform: scale(1.22);
    }
    64% {
      opacity: 0.85;
      transform: scale(0.95);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  /* 3. Hover — tilted pointing hand nudge with radial touch rays */
  .pipiu-sound-icon[data-animate="true"][data-icon="hover"] .pi-hover-hand {
    animation-name: pi-hover-hand;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="hover"] .pi-hover-rays {
    animation-name: pi-hover-rays;
  }
  @keyframes pi-hover-hand {
    0% {
      transform: translateY(0) scale(1);
    }
    22% {
      transform: translateY(-1.6px) scale(0.95, 1.05);
    }
    56% {
      transform: translateY(1px) scale(1.04, 0.96);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }
  @keyframes pi-hover-rays {
    0% {
      transform: scale(1);
    }
    28% {
      transform: scale(1.18);
    }
    66% {
      transform: scale(0.96);
    }
    100% {
      transform: scale(1);
    }
  }

  /* 4. Pop — anticipation squash, elastic expansion, rubbery rebound + confetti & sparkles */
  .pipiu-sound-icon[data-animate="true"][data-icon="pop"] .pi-pop-cone {
    animation-name: pi-pop-cone;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="pop"] .pi-pop-confetti {
    animation-name: pi-pop-confetti;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="pop"] .pi-pop-s1 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.14);
    animation-duration: calc(var(--pi-dur) * 0.72);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="pop"] .pi-pop-s2 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.24);
    animation-duration: calc(var(--pi-dur) * 0.68);
  }
  @keyframes pi-pop-cone {
    0% {
      transform: scale(1) rotate(0);
    }
    16% {
      transform: scale(0.86, 1.08) rotate(6deg);
    }
    42% {
      transform: scale(1.18, 0.9) rotate(-8deg);
    }
    70% {
      transform: scale(0.95, 1.06) rotate(3deg);
    }
    100% {
      transform: scale(1) rotate(0);
    }
  }
  @keyframes pi-pop-confetti {
    0% {
      transform: translate(0, 0) scale(1);
    }
    18% {
      transform: translate(-1.5px, 1.5px) scale(0.8);
    }
    46% {
      transform: translate(2.8px, -2.8px) scale(1.2) rotate(12deg);
    }
    78% {
      transform: translate(-0.4px, 0.4px) scale(0.96);
    }
    100% {
      transform: translate(0, 0) scale(1);
    }
  }

  /* 5. Success — two-note checkmark bounce with staggered sparkles */
  .pipiu-sound-icon[data-animate="true"][data-icon="success"] .pi-success-badge {
    animation-name: pi-success-badge;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="success"] .pi-success-s1 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.3);
    animation-duration: calc(var(--pi-dur) * 0.62);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="success"] .pi-success-s2 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.44);
    animation-duration: calc(var(--pi-dur) * 0.54);
  }
  @keyframes pi-success-badge {
    0% {
      transform: scale(1);
    }
    16% {
      transform: scale(1.1, 0.91) translateY(1px);
    }
    33% {
      transform: scale(0.96, 1.04) translateY(-1px);
    }
    54% {
      transform: scale(1.15, 0.93) translateY(-2.4px) rotate(-5deg);
    }
    78% {
      transform: scale(0.96, 1.03) rotate(2deg);
    }
    100% {
      transform: scale(1) rotate(0);
    }
  }

  /* 6. Error — crisp horizontal shake locked to the two falling knocks */
  .pipiu-sound-icon[data-animate="true"][data-icon="error"] .pi-error-body {
    animation-name: pi-error-body;
    animation-timing-function: cubic-bezier(0.36, 0.07, 0.19, 0.97);
  }
  @keyframes pi-error-body {
    0% {
      transform: translateX(0) rotate(0);
    }
    14% {
      transform: translateX(-3.2px) rotate(-5deg) scale(1.04, 0.96);
    }
    34% {
      transform: translateX(2.8px) rotate(4deg);
    }
    52% {
      transform: translateX(-2.4px) rotate(-4deg) translateY(0.8px);
    }
    72% {
      transform: translateX(1.6px) rotate(2.5deg);
    }
    88% {
      transform: translateX(-0.6px) rotate(-1deg);
    }
    100% {
      transform: translateX(0) rotate(0) scale(1);
    }
  }

  /* 7. Warning — two gentle even pendulum wobbles */
  .pipiu-sound-icon[data-animate="true"][data-icon="warning"] .pi-warning-body {
    animation-name: pi-warning-body;
  }
  @keyframes pi-warning-body {
    0% {
      transform: rotate(0) scale(1);
    }
    18% {
      transform: rotate(-8deg) scale(1.04, 0.97);
    }
    36% {
      transform: rotate(2deg) scale(0.99, 1.01);
    }
    52% {
      transform: rotate(8deg) scale(1.05, 0.97);
    }
    78% {
      transform: rotate(-3deg);
    }
    100% {
      transform: rotate(0) scale(1);
    }
  }

  /* 8. Complete — three-beat cascading checkmarks + sparkles */
  .pipiu-sound-icon[data-animate="true"][data-icon="complete"] .pi-complete-1 {
    animation-name: pi-complete-1;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="complete"] .pi-complete-2 {
    animation-name: pi-complete-2;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="complete"] .pi-complete-s1 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.44);
    animation-duration: calc(var(--pi-dur) * 0.56);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="complete"] .pi-complete-s2 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.52);
    animation-duration: calc(var(--pi-dur) * 0.48);
  }
  @keyframes pi-complete-1 {
    0% {
      transform: translateY(0) scale(1);
    }
    18% {
      transform: translateY(-2.4px) scale(1.12, 0.94) rotate(-4deg);
    }
    42% {
      transform: translateY(0.4px) scale(0.97, 1.03);
    }
    100% {
      transform: translateY(0) scale(1) rotate(0);
    }
  }
  @keyframes pi-complete-2 {
    0%,
    18% {
      transform: translateY(0) scale(1);
    }
    42% {
      transform: translateY(-3px) scale(1.16, 0.94) rotate(5deg);
    }
    68% {
      transform: translateY(0.6px) scale(0.96, 1.04);
    }
    100% {
      transform: translateY(0) scale(1) rotate(0);
    }
  }

  /* 9. Open — animated folder flap hinging open with peeking inner sheet */
  .pipiu-sound-icon[data-animate="true"][data-icon="open"] .pi-open-back {
    animation-name: pi-open-back;
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="open"] .pi-open-sheet {
    animation-name: pi-open-sheet;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="open"] .pi-open-flap {
    animation-name: pi-open-flap;
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-open-back {
    0% {
      transform: translateY(0) scale(1);
    }
    44% {
      transform: translateY(-1.4px) scale(1.03, 1.05);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }
  @keyframes pi-open-sheet {
    0% {
      transform: translateY(0);
    }
    46% {
      transform: translateY(-3.5px) scale(1.04);
    }
    76% {
      transform: translateY(0.5px);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }
  @keyframes pi-open-flap {
    0% {
      transform: skewX(0) scaleY(1) translateY(0);
    }
    46% {
      transform: skewX(-12deg) scaleY(0.84) translateY(1.5px);
    }
    78% {
      transform: skewX(3deg) scaleY(1.04) translateY(-0.5px);
    }
    100% {
      transform: skewX(0) scaleY(1) translateY(0);
    }
  }

  /* 10. Close — folder flap tucks shut with a cozy cushioned squash */
  .pipiu-sound-icon[data-animate="true"][data-icon="close"] .pi-close-back {
    animation-name: pi-close-back;
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="close"] .pi-close-flap {
    animation-name: pi-close-flap;
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-close-back {
    0% {
      transform: translateY(0);
    }
    18% {
      transform: translateY(-1.2px);
    }
    52% {
      transform: translateY(1.2px) scale(1.04, 0.94);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }
  @keyframes pi-close-flap {
    0% {
      transform: translateY(0) skewX(0) scale(1);
    }
    12% {
      transform: translateY(-2.5px) skewX(-7deg) scaleY(0.92);
    }
    48% {
      transform: translateY(1px) skewX(0) scale(1.06, 0.9);
    }
    76% {
      transform: translateY(-0.4px) scale(0.99, 1.02);
    }
    100% {
      transform: translateY(0) skewX(0) scale(1);
    }
  }

  /* 11. Back — quick lead-in nudge then decisive leftward pull */
  .pipiu-sound-icon[data-animate="true"][data-icon="back"] .pi-back-body {
    animation-name: pi-back-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-back-body {
    0% {
      transform: translateX(0) scale(1);
    }
    16% {
      transform: translateX(2px) scaleX(0.93);
    }
    44% {
      transform: translateX(-4.5px) scale(1.1, 0.92);
    }
    76% {
      transform: translateX(1px) scale(0.97, 1.03);
    }
    100% {
      transform: translateX(0) scale(1);
    }
  }

  /* 12. Swipe — horizontal kinetic sweep */
  .pipiu-sound-icon[data-animate="true"][data-icon="swipe"] .pi-swipe-body {
    animation-name: pi-swipe-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-swipe-body {
    0% {
      transform: translateX(0) skewX(0) scale(1);
    }
    14% {
      transform: translateX(-2.5px) skewX(6deg) scale(0.94, 1.04);
    }
    48% {
      transform: translateX(4.8px) skewX(-8deg) scale(1.08, 0.94);
    }
    78% {
      transform: translateX(-1px) skewX(2deg) scale(0.98, 1.02);
    }
    100% {
      transform: translateX(0) skewX(0) scale(1);
    }
  }

  /* 13. Toggle On — brisk rightward thumb slide with elastic pill tilt */
  .pipiu-sound-icon[data-animate="true"][data-icon="toggle-on"] .pi-toggle-on-body {
    animation-name: pi-toggle-on-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="toggle-on"] .pi-toggle-on-thumb {
    animation-name: pi-toggle-on-thumb;
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-toggle-on-body {
    0% {
      transform: rotate(0) scale(1);
    }
    36% {
      transform: rotate(-3deg) scale(1.06, 0.95);
    }
    72% {
      transform: rotate(1.5deg) scale(0.98, 1.02);
    }
    100% {
      transform: rotate(0) scale(1);
    }
  }
  @keyframes pi-toggle-on-thumb {
    0% {
      transform: translateX(-9px) scale(0.9);
    }
    44% {
      transform: translateX(1.6px) scale(1.16, 0.9);
    }
    76% {
      transform: translateX(-0.6px) scale(0.96, 1.04);
    }
    100% {
      transform: translateX(0) scale(1);
    }
  }

  /* 14. Toggle Off — brisk leftward thumb slide with soft drop */
  .pipiu-sound-icon[data-animate="true"][data-icon="toggle-off"] .pi-toggle-off-body {
    animation-name: pi-toggle-off-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="toggle-off"] .pi-toggle-off-thumb {
    animation-name: pi-toggle-off-thumb;
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-toggle-off-body {
    0% {
      transform: translateY(0) rotate(0) scale(1);
    }
    38% {
      transform: translateY(0.8px) rotate(2.5deg) scale(1.04, 0.95);
    }
    74% {
      transform: translateY(-0.3px) rotate(-1deg) scale(0.99, 1.01);
    }
    100% {
      transform: translateY(0) rotate(0) scale(1);
    }
  }
  @keyframes pi-toggle-off-thumb {
    0% {
      transform: translateX(9px) scale(0.9);
    }
    44% {
      transform: translateX(-1.4px) scale(1.14, 0.9);
    }
    76% {
      transform: translateX(0.6px) scale(0.96, 1.04);
    }
    100% {
      transform: translateX(0) scale(1);
    }
  }

  /* 15. Select — crisp press, upward lift, and subtle sparkle */
  .pipiu-sound-icon[data-animate="true"][data-icon="select"] .pi-select-body {
    animation-name: pi-select-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="select"] .pi-select-s1 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.28);
    animation-duration: calc(var(--pi-dur) * 0.58);
  }
  @keyframes pi-select-body {
    0% {
      transform: translateY(0) scale(1) rotate(0);
    }
    18% {
      transform: translateY(0.8px) scale(0.9, 1.06);
    }
    48% {
      transform: translateY(-2.2px) scale(1.08, 0.96) rotate(-3deg);
    }
    78% {
      transform: translateY(0.3px) scale(0.98, 1.02) rotate(1deg);
    }
    100% {
      transform: translateY(0) scale(1) rotate(0);
    }
  }

  /* 16. Deselect — gentle receding step-back and calm settle */
  .pipiu-sound-icon[data-animate="true"][data-icon="deselect"] .pi-deselect-body {
    animation-name: pi-deselect-body;
  }
  @keyframes pi-deselect-body {
    0% {
      transform: translateY(0) scale(1) rotate(0);
    }
    32% {
      transform: translateY(1.4px) scale(0.88) rotate(3deg);
    }
    68% {
      transform: translateY(-0.4px) scale(1.03) rotate(-1deg);
    }
    100% {
      transform: translateY(0) scale(1) rotate(0);
    }
  }

  /* 17. Sparkle — three-star staggered chime twinkle */
  .pipiu-sound-icon[data-animate="true"][data-icon="sparkle"] .pi-sparkle-1 {
    animation-name: pi-sparkle-twinkle-a;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="sparkle"] .pi-sparkle-2 {
    animation-name: pi-sparkle-twinkle-b;
    animation-delay: calc(var(--pi-dur) * 0.16);
    animation-duration: calc(var(--pi-dur) * 0.78);
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="sparkle"] .pi-sparkle-3 {
    animation-name: pi-sparkle-twinkle-a;
    animation-delay: calc(var(--pi-dur) * 0.34);
    animation-duration: calc(var(--pi-dur) * 0.66);
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-sparkle-twinkle-a {
    0% {
      transform: scale(1) rotate(0);
    }
    32% {
      transform: scale(1.26) rotate(18deg);
    }
    66% {
      transform: scale(0.92) rotate(-6deg);
    }
    100% {
      transform: scale(1) rotate(0);
    }
  }
  @keyframes pi-sparkle-twinkle-b {
    0% {
      transform: scale(1) rotate(0);
    }
    34% {
      transform: scale(1.32) rotate(-22deg);
    }
    68% {
      transform: scale(0.9) rotate(6deg);
    }
    100% {
      transform: scale(1) rotate(0);
    }
  }

  /* 18. Bubble — soft wobbly expansion and buoyant floating companions */
  .pipiu-sound-icon[data-animate="true"][data-icon="bubble"] .pi-bubble-main {
    animation-name: pi-bubble-main;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="bubble"] .pi-bubble-s1 {
    animation-name: pi-bubble-float-1;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="bubble"] .pi-bubble-s2 {
    animation-name: pi-bubble-float-2;
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-bubble-main {
    0% {
      transform: translateY(0) scale(1);
    }
    18% {
      transform: translateY(1.2px) scale(1.09, 0.9);
    }
    48% {
      transform: translateY(-3.2px) scale(0.93, 1.12);
    }
    74% {
      transform: translateY(-1.2px) scale(1.07, 0.95);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }
  @keyframes pi-bubble-float-1 {
    0% {
      transform: translate(0, 0) scale(1);
    }
    32% {
      transform: translate(1px, -3px) scale(1.14, 0.94);
    }
    66% {
      transform: translate(-0.4px, -1.6px) scale(0.96, 1.06);
    }
    100% {
      transform: translate(0, 0) scale(1);
    }
  }
  @keyframes pi-bubble-float-2 {
    0%,
    14% {
      transform: translateY(0) scale(1);
    }
    52% {
      transform: translateY(-3.6px) scale(1.18, 0.95);
    }
    80% {
      transform: translateY(-0.6px) scale(0.95, 1.05);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }

  /* 19. Heart — two-beat lub-dub heartbeat synced to 0% and 36% */
  .pipiu-sound-icon[data-animate="true"][data-icon="heart"] .pi-heart-body {
    animation-name: pi-heart-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="heart"] .pi-heart-s1 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.36);
    animation-duration: calc(var(--pi-dur) * 0.56);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="heart"] .pi-heart-s2 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.44);
    animation-duration: calc(var(--pi-dur) * 0.52);
  }
  @keyframes pi-heart-body {
    0% {
      transform: translateY(0) scale(1) rotate(0);
    }
    14% {
      transform: translateY(-1px) scale(1.18, 1.12);
    }
    30% {
      transform: translateY(0.2px) scale(0.95, 0.98);
    }
    48% {
      transform: translateY(-2px) scale(1.24, 1.16) rotate(-4deg);
    }
    74% {
      transform: translateY(0.4px) scale(0.96, 1.03) rotate(2deg);
    }
    100% {
      transform: translateY(0) scale(1) rotate(0);
    }
  }

  /* 20. Achievement — rising trophy bounce with celebratory sparkles */
  .pipiu-sound-icon[data-animate="true"][data-icon="achievement"] .pi-trophy-body {
    animation-name: pi-trophy-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="achievement"] .pi-trophy-s1 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.36);
    animation-duration: calc(var(--pi-dur) * 0.56);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="achievement"] .pi-trophy-s2 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.48);
    animation-duration: calc(var(--pi-dur) * 0.5);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="achievement"] .pi-trophy-s3 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.58);
    animation-duration: calc(var(--pi-dur) * 0.42);
  }
  @keyframes pi-trophy-body {
    0% {
      transform: translateY(0) scale(1) rotate(0);
    }
    10% {
      transform: translateY(0.6px) scale(1.08, 0.88);
    }
    28% {
      transform: translateY(-1.8px) scale(0.97, 1.06) rotate(-5deg);
    }
    54% {
      transform: translateY(-4px) scale(1.12, 0.95) rotate(5deg);
    }
    80% {
      transform: translateY(0.6px) scale(1.06, 0.94) rotate(-2deg);
    }
    100% {
      transform: translateY(0) scale(1) rotate(0);
    }
  }

  /* 21. Notification — swinging bell dome, lagging clapper, and chime sparkles */
  .pipiu-sound-icon[data-animate="true"][data-icon="notification"] .pi-bell-dome {
    animation-name: pi-bell-dome;
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="notification"] .pi-bell-clapper {
    animation-name: pi-bell-clapper;
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="notification"] .pi-bell-s1 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.08);
    animation-duration: calc(var(--pi-dur) * 0.6);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="notification"] .pi-bell-s2 {
    animation-name: pi-sparkle-pop;
    animation-delay: calc(var(--pi-dur) * 0.24);
    animation-duration: calc(var(--pi-dur) * 0.6);
  }
  @keyframes pi-bell-dome {
    0% {
      transform: rotate(0) scale(1);
    }
    16% {
      transform: rotate(-16deg) scale(1.05, 0.98);
    }
    36% {
      transform: rotate(14deg) scale(1.04);
    }
    56% {
      transform: rotate(-9deg);
    }
    76% {
      transform: rotate(5deg);
    }
    90% {
      transform: rotate(-2deg);
    }
    100% {
      transform: rotate(0) scale(1);
    }
  }
  @keyframes pi-bell-clapper {
    0% {
      transform: translateX(0);
    }
    20% {
      transform: translateX(2.4px);
    }
    40% {
      transform: translateX(-2.2px);
    }
    60% {
      transform: translateX(1.4px);
    }
    80% {
      transform: translateX(-0.8px);
    }
    100% {
      transform: translateX(0);
    }
  }

  /* 22. Send — paper plane launch up-right with trailing air pills */
  .pipiu-sound-icon[data-animate="true"][data-icon="send"] .pi-send-plane {
    animation-name: pi-send-plane;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="send"] .pi-send-trail {
    animation-name: pi-send-trail;
  }
  @keyframes pi-send-plane {
    0% {
      transform: translate(0, 0) scale(1) rotate(0);
    }
    16% {
      transform: translate(-2px, 2px) scale(0.92) rotate(-6deg);
    }
    46% {
      transform: translate(4.5px, -4.5px) scale(1.08, 0.95) rotate(6deg);
    }
    78% {
      transform: translate(-0.8px, 0.8px) scale(0.98) rotate(-2deg);
    }
    100% {
      transform: translate(0, 0) scale(1) rotate(0);
    }
  }
  @keyframes pi-send-trail {
    0%,
    14% {
      opacity: 0;
      transform: translate(-2px, 2px) scale(0.6);
    }
    36% {
      opacity: 0.95;
      transform: translate(1px, -1px) scale(1.08);
    }
    72% {
      opacity: 0;
      transform: translate(3px, -3px) scale(1.18);
    }
    100% {
      opacity: 0;
    }
  }

  /* 23. Receive — falling drop landing softly in the tray */
  .pipiu-sound-icon[data-animate="true"][data-icon="receive"] .pi-receive-drop {
    animation-name: pi-receive-drop;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="receive"] .pi-receive-tray {
    animation-name: pi-receive-tray;
    animation-timing-function: var(--motion-spring-ease);
  }
  @keyframes pi-receive-drop {
    0% {
      transform: translateY(0) scale(1);
    }
    12% {
      transform: translateY(-4px) scale(0.92, 1.1);
    }
    46% {
      transform: translateY(2.2px) scale(1.12, 0.86);
    }
    74% {
      transform: translateY(-0.8px) scale(0.97, 1.04);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }
  @keyframes pi-receive-tray {
    0%,
    28% {
      transform: translateY(0) scale(1);
    }
    48% {
      transform: translateY(1.6px) scale(1.08, 0.9);
    }
    78% {
      transform: translateY(-0.4px) scale(0.99, 1.02);
    }
    100% {
      transform: translateY(0) scale(1);
    }
  }

  /* 24. Message — playful two-step bubble bounce with waving typing dots */
  .pipiu-sound-icon[data-animate="true"][data-icon="message"] .pi-msg-body {
    animation-name: pi-msg-body;
    animation-timing-function: var(--motion-spring-ease);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="message"] .pi-msg-dot-1 {
    animation-name: pi-msg-dot;
    animation-delay: calc(var(--pi-dur) * 0.04);
    animation-duration: calc(var(--pi-dur) * 0.56);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="message"] .pi-msg-dot-2 {
    animation-name: pi-msg-dot;
    animation-delay: calc(var(--pi-dur) * 0.16);
    animation-duration: calc(var(--pi-dur) * 0.56);
  }
  .pipiu-sound-icon[data-animate="true"][data-icon="message"] .pi-msg-dot-3 {
    animation-name: pi-msg-dot;
    animation-delay: calc(var(--pi-dur) * 0.28);
    animation-duration: calc(var(--pi-dur) * 0.56);
  }
  @keyframes pi-msg-body {
    0% {
      transform: translateY(0) scale(1) rotate(0);
    }
    18% {
      transform: translateY(0.6px) scale(1.08, 0.9);
    }
    40% {
      transform: translateY(-2.4px) scale(0.96, 1.06) rotate(-5deg);
    }
    62% {
      transform: translateY(-3px) scale(1.07, 0.96) rotate(4deg);
    }
    84% {
      transform: translateY(0.4px) scale(0.98, 1.02) rotate(-1deg);
    }
    100% {
      transform: translateY(0) scale(1) rotate(0);
    }
  }
  @keyframes pi-msg-dot {
    0%,
    100% {
      transform: translateY(0) scale(1);
    }
    40% {
      transform: translateY(-2.2px) scale(1.22);
    }
    70% {
      transform: translateY(0.4px) scale(0.92);
    }
  }

  /* Shared subtle sparkle burst */
  @keyframes pi-sparkle-pop {
    0% {
      opacity: 0;
      transform: scale(0.35) rotate(-18deg);
    }
    36% {
      opacity: 0.95;
      transform: scale(1.15) rotate(8deg);
    }
    70% {
      opacity: 0.65;
      transform: scale(0.92) rotate(18deg);
    }
    100% {
      opacity: 0;
      transform: scale(0.45) rotate(28deg);
    }
  }
}
```
