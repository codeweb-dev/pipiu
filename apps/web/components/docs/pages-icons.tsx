"use client"

import type { Preset } from "pipiu"
import { DocCodeCard, DocCodeTabs } from "./code-card"
import { IconsAnimationsDemo, IconsUsageDemo, IconSyncDemo } from "./demos"
import type { DocPageId } from "./navigation"

export type IconsPageId = Extract<
  DocPageId,
  | "icons-installation"
  | "icons-usage"
  | "icons-animations"
  | "icons-customization"
  | "sound-synchronization"
>

export function IconsPage({ pageId, sounds }: { pageId: IconsPageId; sounds: readonly Preset[] }) {
  if (pageId === "icons-installation") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Animated Icons</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Installation
          </h1>
          <p className="mt-2 text-secondary-text">
            All 24 bold monochrome animated icons live in the reusable <code>@pipiu/icons</code>{" "}
            package with zero runtime dependencies. Use React components, framework-free SVG
            strings, or copy standalone SVGs and CSS directly from <code>docs/pipiu-icons.md</code>.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Workspace &amp; entry points</h2>
          <DocCodeTabs
            ariaLabel="Icon package entry points"
            tabs={[
              {
                id: "react",
                label: "React",
                code: `// Build the workspace package
pnpm --filter @pipiu/icons build

// Import React component + CSS keyframes
import { SoundIcon } from "@pipiu/icons"
import "@pipiu/icons/styles.css"`,
              },
              {
                id: "svg",
                label: "Vanilla JS / HTML",
                code: `// Zero React dependency entry point
import { renderSoundIconSvg, soundIconSvgs } from "@pipiu/icons/svg"
import "@pipiu/icons/styles.css"

const markup = renderSoundIconSvg("bubble", { size: 24, animated: true })`,
              },
            ]}
          />
        </section>
      </div>
    )
  }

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
            <code>currentColor</code>. Increment <code>playId</code> whenever the sound triggers (or
            even without sound) to replay the animation cleanly.
          </p>
        </header>

        <IconsUsageDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">With or without Pipiu audio</h2>
          <DocCodeTabs
            ariaLabel="Icon usage examples"
            tabs={[
              {
                id: "with-sound",
                label: "With Sound",
                code: `import { useState } from "react"
import { SoundIcon } from "@pipiu/icons"
import "@pipiu/icons/styles.css"
import { useSound } from "@pipiu/react"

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
}`,
              },
              {
                id: "without-sound",
                label: "Without Sound / Static",
                code: `import { SoundIcon } from "@pipiu/icons"

// Animated purely on UI state change
<SoundIcon id="sparkle" playId={count} className="size-5" />

// Static semantic icon (never animates)
<SoundIcon id="notification" animated={false} title="Notifications" className="size-5" />`,
              },
            ]}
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
            Animation
          </h1>
          <p className="mt-2 text-secondary-text">
            Every icon animates exclusively via GPU-composited <code>transform</code> and{" "}
            <code>opacity</code> keyframes keyed by <code>data-icon</code> and{" "}
            <code>data-animate=&quot;true&quot;</code>, keeping button backgrounds steady.
            Animations stop automatically when <code>prefers-reduced-motion: reduce</code> is
            enabled.
          </p>
        </header>

        <IconsAnimationsDemo sounds={sounds} />

        <section className="grid gap-3">
          <h2 className="text-foreground">CSS hook &amp; reduced motion</h2>
          <DocCodeCard
            title="packages/icons/src/styles.css"
            text={`@media (prefers-reduced-motion: no-preference) {
  .pipiu-sound-icon[data-animate="true"] g,
  .pipiu-sound-icon[data-animate="true"] path,
  .pipiu-sound-icon[data-animate="true"] circle {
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

  if (pageId === "icons-customization") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Animated Icons</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Customization
          </h1>
          <p className="mt-2 text-secondary-text">
            Style size and ink color with standard CSS (<code>currentColor</code>), provide an
            accessible <code>title</code> when an icon stands alone, or render raw SVG markup into
            HTML, Vue, or Nuxt templates.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Sizing, color, static mode &amp; SVG export</h2>
          <DocCodeCard
            title="custom-icons.ts"
            text={`import { renderSoundIconSvg } from "@pipiu/icons/svg"

// 1. Custom size, static rendering, and accessible title
const staticBell = renderSoundIconSvg("notification", {
  size: 28,
  animated: false,
  title: "Unread notifications",
  className: "text-[#0F0F0F]",
})

// 2. Custom duration synchronized with CSS animation
const slowBubble = renderSoundIconSvg("bubble", {
  size: 24,
  duration: 320,
  animated: true,
})`}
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
          text={`import { SoundIcon, getSoundIconDuration } from "@pipiu/icons"

const audioDuration = 280 // customized duration in ms
const visualDuration = getSoundIconDuration("bubble", audioDuration)

// Pass duration directly to <SoundIcon /> so --pi-dur stays synced:
<SoundIcon id="bubble" playId={playId} duration={audioDuration} />`}
        />
      </section>
    </div>
  )
}
