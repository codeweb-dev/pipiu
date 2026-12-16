"use client"

import type { Preset } from "pipiu"
import { DocCodeCard } from "./code-card"
import { IconsAnimationsDemo, IconsUsageDemo, IconSyncDemo } from "./demos"
import type { DocPageId } from "./navigation"

export type IconsPageId = Extract<
  DocPageId,
  "icons-usage" | "icons-animations" | "sound-synchronization"
>

export function IconsPage({ pageId, sounds }: { pageId: IconsPageId; sounds: readonly Preset[] }) {
  if (pageId === "icons-usage") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Animated Icons</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Usage
          </h1>
          <p className="mt-2 text-secondary-text">
            Each of the 24 Pipiu sounds pairs with a bold, rounded monochrome{" "}
            <code>&lt;SoundIcon /&gt;</code> built on a 32×32 SVG grid using{" "}
            <code>currentColor</code>. Increment <code>playId</code> whenever the sound triggers to
            replay the animation cleanly.
          </p>
        </header>

        <IconsUsageDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">Component usage</h2>
          <DocCodeCard
            title="sound-icon-button.tsx"
            text={`import { useState } from "react"
import { useSound } from "@pipiu/react"
import { SoundIcon } from "./sound-icons"

export function AnimatedAction() {
  const [playId, setPlayId] = useState(0)
  const { play } = useSound("heart")

  return (
    <button
      type="button"
      onClick={(event) => {
        setPlayId((n) => n + 1)
        void play(undefined, event.nativeEvent)
      }}
    >
      <SoundIcon id="heart" playId={playId} className="size-5 text-foreground" />
      <span>Like</span>
    </button>
  )
}`}
          />
        </section>
      </div>
    )
  }

  if (pageId === "icons-animations") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Animated Icons</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Animations
          </h1>
          <p className="mt-2 text-secondary-text">
            Every icon animates exclusively via GPU-composited <code>transform</code> and{" "}
            <code>opacity</code> keyframes keyed by <code>data-icon</code> and{" "}
            <code>data-animate=&quot;true&quot;</code>. Animations stop automatically when{" "}
            <code>prefers-reduced-motion: reduce</code> is enabled.
          </p>
        </header>

        <IconsAnimationsDemo sounds={sounds} />

        <section className="grid gap-3">
          <h2 className="text-foreground">CSS hook &amp; reduced motion</h2>
          <DocCodeCard
            title="sound-icons.css"
            text={`@media (prefers-reduced-motion: no-preference) {
  .pipiu-sound-icon[data-animate="true"] g,
  .pipiu-sound-icon[data-animate="true"] path {
    animation-duration: var(--pi-dur, 320ms);
    animation-fill-mode: both;
    animation-timing-function: var(--motion-ease-out);
  }
}`}
          />
        </section>
      </div>
    )
  }

  return (
    <div className="grid min-w-0 gap-7">
      <header>
        <p className="text-muted-foreground">Animated Icons</p>
        <h1 tabIndex={-1} className="mt-1 text-foreground">
          Sound Synchronization
        </h1>
        <p className="mt-2 text-secondary-text">
          <code>getSoundIconDuration(id, audioDurationMs)</code> maps each cue&apos;s audio length
          plus its visual settling tail into the CSS custom property <code>--pi-dur</code>, keeping
          motion aligned when you customize duration.
        </p>
      </header>

      <IconSyncDemo />

      <section className="grid gap-3">
        <h2 className="text-foreground">Timing formula</h2>
        <DocCodeCard
          title="timing.ts"
          text={`import { getSoundIconDuration } from "./sound-icons/timing"

const audioDuration = 280 // customized duration in ms
const visualDuration = getSoundIconDuration("bubble", audioDuration)

// Pass duration directly to <SoundIcon /> so --pi-dur stays synced:
<SoundIcon id="bubble" playId={playId} duration={audioDuration} />`}
        />
      </section>
    </div>
  )
}
