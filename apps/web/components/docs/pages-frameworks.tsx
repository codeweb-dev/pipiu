"use client"

import { DocCodeCard, DocCodeTabs } from "./code-card"
import {
  JavaScriptInteractiveDemo,
  NextjsInteractiveDemo,
  NoBuildInteractiveDemo,
  NuxtInteractiveDemo,
  ReactInteractiveDemo,
  VueInteractiveDemo,
} from "./demos"
import type { DocPageId } from "./navigation"

export type FrameworkPageId = Extract<
  DocPageId,
  "react" | "nextjs" | "vue" | "nuxt" | "javascript" | "typescript" | "no-build-step"
>

export function FrameworkPage({ pageId }: { pageId: FrameworkPageId }) {
  if (pageId === "react") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Frameworks</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            React
          </h1>
          <p className="mt-2 text-secondary-text">
            <code>@pipiu/react</code> provides hooks and accessible components backed by{" "}
            <code>useSyncExternalStore</code>. Wrap your app in <code>PipiuProvider</code> or use{" "}
            <code>useSound</code>, <code>usePipiuControls</code>, and <code>SoundButton</code>{" "}
            standalone.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Setup</h2>
          <p className="text-secondary-text">
            Build or link <code>pipiu</code> and <code>@pipiu/react</code> in the workspace (React
            18 or 19 peer dependency):
          </p>
          <DocCodeCard
            title="package.json"
            text={`{\n  "dependencies": {\n    "pipiu": "workspace:*",\n    "@pipiu/react": "workspace:*"\n  }\n}`}
          />
        </section>

        <ReactInteractiveDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">Hooks &amp; components</h2>
          <DocCodeTabs
            ariaLabel="React integration examples"
            tabs={[
              {
                id: "hooks",
                label: "Hooks",
                code: `import { PipiuProvider, usePipiuControls, useSound } from "@pipiu/react"

function LikeButton() {
  const { play, isPlaying } = useSound("heart", { pitch: 1.05 })
  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      {isPlaying ? "Liked!" : "Like"}
    </button>
  )
}

function MuteToggle() {
  const { muted, toggleMute } = usePipiuControls()
  return (
    <button type="button" onClick={toggleMute}>
      {muted ? "Unmute" : "Mute"}
    </button>
  )
}

export function App() {
  return (
    <PipiuProvider defaults={{ volume: 0.45, spatial: true }}>
      <LikeButton />
      <MuteToggle />
    </PipiuProvider>
  )
}`,
              },
              {
                id: "components",
                label: "SoundButton",
                code: `import { SoundButton, SoundTrigger } from "@pipiu/react"

export function Actions() {
  return (
    <div className="flex gap-2">
      <SoundButton sound="send" soundOptions={{ pitch: 1.05 }}>
        Send message
      </SoundButton>

      <SoundTrigger sound="hover" trigger="pointerEnter">
        <span>Hoverable badge</span>
      </SoundTrigger>
    </div>
  )
}`,
              },
              {
                id: "treeshake",
                label: "Single Sound",
                code: `import { bubble } from "pipiu/sounds/bubble"
import { useSound } from "@pipiu/react"

export function BubbleTrigger() {
  const { play } = useSound(bubble)
  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      Bubble
    </button>
  )
}`,
              },
            ]}
          />
        </section>
      </div>
    )
  }

  if (pageId === "nextjs") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Frameworks</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Next.js
          </h1>
          <p className="mt-2 text-secondary-text">
            <code>@pipiu/next</code> is built for SSR and static exports. It avoids{" "}
            <code>window</code> and <code>AudioContext</code> on the server, syncs preferences after
            hydration, and stops active previews automatically when navigating routes.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Setup</h2>
          <p className="text-secondary-text">
            Add <code>@pipiu/next</code> alongside <code>pipiu</code> and mount{" "}
            <code>PipiuAppProvider</code> in your root App Router layout:
          </p>
          <DocCodeCard
            title="package.json"
            text={`{\n  "dependencies": {\n    "pipiu": "workspace:*",\n    "@pipiu/next": "workspace:*"\n  }\n}`}
          />
        </section>

        <NextjsInteractiveDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">App Router &amp; Pages Router</h2>
          <DocCodeTabs
            ariaLabel="Next.js integration examples"
            tabs={[
              {
                id: "app-router",
                label: "app/layout.tsx",
                code: `import type { ReactNode } from "react"
import { PipiuAppProvider } from "@pipiu/next/navigation"

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PipiuAppProvider
          defaults={{ volume: 0.4, spatial: true }}
          storageKey="pipiu-preferences"
          stopOnRouteChange
        >
          {children}
        </PipiuAppProvider>
      </body>
    </html>
  )
}`,
              },
              {
                id: "client",
                label: "Client Component",
                code: `"use client"

import { SoundButton, usePipiuControls, useSound } from "@pipiu/next"

export function SaveToolbar() {
  const { play } = useSound("success")
  const { muted, toggleMute } = usePipiuControls()

  return (
    <div>
      <SoundButton sound="click">Inspect</SoundButton>
      <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
        Save changes
      </button>
      <button type="button" onClick={toggleMute}>
        {muted ? "Sound off" : "Sound on"}
      </button>
    </div>
  )
}`,
              },
              {
                id: "pages",
                label: "Pages Router",
                code: `import type { AppProps } from "next/app"
import { useRouter } from "next/router"
import { PipiuNextProvider } from "@pipiu/next"

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter()
  return (
    <PipiuNextProvider pathname={router.asPath} storageKey="pipiu-preferences">
      <Component {...pageProps} />
    </PipiuNextProvider>
  )
}`,
              },
            ]}
          />
        </section>
      </div>
    )
  }

  if (pageId === "vue") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Frameworks</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Vue
          </h1>
          <p className="mt-2 text-secondary-text">
            <code>@pipiu/vue</code> ships Vue 3 composables (<code>useSound</code>,{" "}
            <code>usePipiuControls</code>, <code>usePipiu</code>), the{" "}
            <code>createPipiuPlugin</code> app plugin, the <code>v-sound</code> directive, and{" "}
            <code>SoundButton</code>.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Setup</h2>
          <p className="text-secondary-text">
            Include <code>pipiu</code> and <code>@pipiu/vue</code> (peer dependency{" "}
            <code>vue ^3.3.0</code>) and register the plugin in <code>main.ts</code>:
          </p>
          <DocCodeCard
            title="src/main.ts"
            text={`import { createApp } from "vue"\nimport { createPipiuPlugin } from "@pipiu/vue"\nimport App from "./App.vue"\n\nconst app = createApp(App)\napp.use(createPipiuPlugin({ defaults: { volume: 0.45, spatial: true } }))\napp.mount("#app")`}
          />
        </section>

        <VueInteractiveDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">Composables &amp; directives</h2>
          <DocCodeTabs
            ariaLabel="Vue integration examples"
            tabs={[
              {
                id: "composables",
                label: "Composables",
                code: `<script setup lang="ts">
import { usePipiuControls, useSound } from "@pipiu/vue"

const { play, isPlaying } = useSound("success", { pitch: 1.05 })
const { muted, toggleMute, volume, setVolume } = usePipiuControls()
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    {{ isPlaying ? "Playing..." : "Save" }}
  </button>

  <button type="button" @click="toggleMute">
    {{ muted ? "Unmute" : "Mute" }}
  </button>

  <input
    type="range"
    min="0"
    max="1"
    step="0.05"
    :value="volume"
    @input="(e) => setVolume(Number((e.target as HTMLInputElement).value))"
  />
</template>`,
              },
              {
                id: "directive",
                label: "v-sound & SoundButton",
                code: `<script setup lang="ts">
import { SoundButton } from "@pipiu/vue"
</script>

<template>
  <button v-sound="'click'" type="button">Simple click</button>
  <button v-sound="{ id: 'bubble', pitch: 1.2 }" type="button">High bubble</button>
  <button v-sound:pointerenter="'hover'" type="button">Hover cue</button>
  <SoundButton sound="pop">Open modal</SoundButton>
</template>`,
              },
              {
                id: "treeshake",
                label: "Single Sound",
                code: `<script setup lang="ts">
import { bubble } from "pipiu/sounds/bubble"
import { useSound } from "@pipiu/vue"

const { play } = useSound(bubble)
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    Bubble
  </button>
</template>`,
              },
            ]}
          />
        </section>
      </div>
    )
  }

  if (pageId === "nuxt") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Frameworks</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Nuxt
          </h1>
          <p className="mt-2 text-secondary-text">
            <code>@pipiu/nuxt</code> is designed for Nuxt 3 and Nuxt 4 universal rendering. Server
            renders skip <code>AudioContext</code> and storage access, hydrate cleanly, and clear
            active sounds on route transitions.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Setup</h2>
          <p className="text-secondary-text">
            Create a Nuxt plugin or enable the built-in plugin entry in <code>nuxt.config.ts</code>:
          </p>
          <DocCodeTabs
            ariaLabel="Nuxt setup files"
            tabs={[
              {
                id: "plugin",
                label: "plugins/pipiu.ts",
                code: `import { defineNuxtPlugin } from "#app"
import { createPipiuNuxtPlugin } from "@pipiu/nuxt"

export default defineNuxtPlugin(
  createPipiuNuxtPlugin({
    defaults: { volume: 0.45, spatial: true },
    storageKey: "pipiu-preferences",
    stopOnRouteChange: true,
  }),
)`,
              },
              {
                id: "config",
                label: "nuxt.config.ts",
                code: `export default defineNuxtConfig({
  plugins: ["@pipiu/nuxt/plugin"],
})`,
              },
            ]}
          />
        </section>

        <NuxtInteractiveDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">Page &amp; component usage</h2>
          <DocCodeCard
            title="pages/index.vue"
            text={`<script setup lang="ts">
import { SoundButton, usePipiuControls, useSound } from "@pipiu/nuxt"

const { play, isPlaying } = useSound("notification")
const { muted, toggleMute } = usePipiuControls()
</script>

<template>
  <main>
    <SoundButton sound="click">Tap</SoundButton>
    <button type="button" @click="(event) => void play(undefined, event)">
      {{ isPlaying ? "Chime active" : "Trigger notification" }}
    </button>
    <button v-sound="'pop'" type="button">Directive cue</button>
    <button type="button" @click="toggleMute">
      {{ muted ? "Unmute" : "Mute" }}
    </button>
  </main>
</template>`}
          />
        </section>
      </div>
    )
  }

  if (pageId === "javascript") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Frameworks</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            JavaScript
          </h1>
          <p className="mt-2 text-secondary-text">
            Use <code>pipiu</code> directly in vanilla JavaScript or TypeScript with zero framework
            dependencies. Attach listeners to individual elements or bind entire containers with{" "}
            <code>bindSounds</code>.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Setup</h2>
          <DocCodeCard
            title="package.json"
            text={`{\n  "dependencies": {\n    "pipiu": "workspace:*"\n  }\n}`}
          />
        </section>

        <JavaScriptInteractiveDemo />

        <section className="grid gap-3">
          <h2 className="text-foreground">Direct API &amp; DOM helpers</h2>
          <DocCodeTabs
            ariaLabel="JavaScript examples"
            tabs={[
              {
                id: "direct",
                label: "Direct API",
                code: `import { pipiu, spatialFromInteraction } from "pipiu"

const button = document.querySelector("#save")
button?.addEventListener("click", async (event) => {
  const result = await pipiu.play("success", {
    pitch: 1.05,
    spatial: spatialFromInteraction(event),
  })
  if (result.status === "started") {
    await result.playback.finished
  }
})`,
              },
              {
                id: "attach",
                label: "attachSound & bindSounds",
                code: `import { attachSound, bindSounds, setMuted } from "pipiu"

// 1. Attach to a specific element (returns cleanup function)
const detach = attachSound(saveButton, "click", {
  options: { pitch: 1.1 },
})

// 2. Or delegate across any [data-pipiu-sound] element
const unbind = bindSounds(document, {
  events: ["click", "pointerenter"],
})

// Global mute control
setMuted(false)`,
              },
              {
                id: "treeshake",
                label: "Tree-shaken",
                code: `import { click } from "pipiu/sounds/click"
import { createSoundPlayer } from "pipiu"

// Play directly via shared runtime
await click.play({ volume: 0.45 })

// Or isolate a minimal player with only needed sounds
const player = createSoundPlayer([click], { volume: 0.5 })
await player.play("click")`,
              },
            ]}
          />
        </section>
      </div>
    )
  }

  if (pageId === "typescript") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Frameworks</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            TypeScript
          </h1>
          <p className="mt-2 text-secondary-text">
            Pipiu ships strict TypeScript declarations across every package. Sound IDs, options,
            spatial coordinates, and playback results narrow automatically with zero{" "}
            <code>any</code> types.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Typed playback &amp; discriminated results</h2>
          <DocCodeTabs
            ariaLabel="TypeScript examples"
            tabs={[
              {
                id: "strict",
                label: "Typed IDs & Options",
                code: `import {
  pipiu,
  spatialFromInteraction,
  type PlayResult,
  type SoundId,
  type SoundOptions,
} from "pipiu"

const cue: SoundId = "bubble"
const options: SoundOptions = {
  pitch: 1.1,
  duration: 180,
  delay: 0,
  spatial: { x: -0.25, y: 0.1, distance: 0.3, intensity: 0.8 },
}

export async function triggerCue(event: PointerEvent): Promise<PlayResult> {
  const result = await pipiu.play(cue, {
    ...options,
    spatial: spatialFromInteraction(event),
  })

  if (result.status === "started") {
    const reason = await result.playback.finished
    console.info("Completed:", reason)
  }

  return result
}`,
              },
              {
                id: "module",
                label: "Tree-shaken SoundModule",
                code: `import { createSoundPlayer, type SoundModule } from "pipiu"
import { click } from "pipiu/sounds/click"
import { success } from "pipiu/sounds/success"

const modules: readonly SoundModule[] = [click, success]
const player = createSoundPlayer(modules, { volume: 0.45, spatial: true })

await player.play("success", { pitch: 1.05 })`,
              },
            ]}
          />
        </section>
      </div>
    )
  }

  return (
    <div className="grid min-w-0 gap-7">
      <header>
        <p className="text-muted-foreground">Frameworks</p>
        <h1 tabIndex={-1} className="mt-1 text-foreground">
          No Build Step
        </h1>
        <p className="mt-2 text-secondary-text">
          Use Pipiu in plain HTML files without npm or a bundler. Building <code>pipiu</code>{" "}
          outputs both a native browser ES module (<code>pipiu.mjs</code>) and a classic global
          script (<code>pipiu.global.js</code>).
        </p>
      </header>

      <section className="grid gap-3">
        <h2 className="text-foreground">Prepare browser bundles</h2>
        <p className="text-secondary-text">
          Build the standalone browser files locally and copy them beside your HTML page (or serve
          them from your static assets directory):
        </p>
        <DocCodeCard
          title="terminal"
          text={`pnpm --filter pipiu build\n# Outputs:\n# packages/core/dist/browser/pipiu.mjs\n# packages/core/dist/browser/pipiu.global.js`}
        />
      </section>

      <NoBuildInteractiveDemo />

      <section className="grid gap-3">
        <h2 className="text-foreground">HTML integration</h2>
        <DocCodeTabs
          ariaLabel="No build step HTML examples"
          tabs={[
            {
              id: "esm",
              label: "ES Module",
              code: `<!doctype html>
<html lang="en">
  <body>
    <button data-pipiu-sound="pop">Pop</button>
    <button data-pipiu-sound="toggle-on" data-pipiu-pitch="1.1">Enable</button>
    <button id="custom">Play Sparkle</button>

    <script type="module">
      import { bindSounds, sparkle } from "./pipiu.mjs"

      bindSounds(document)
      document.getElementById("custom")?.addEventListener("click", () => {
        void sparkle.play({ volume: 0.6 })
      })
    </script>
  </body>
</html>`,
            },
            {
              id: "iife",
              label: "Global Script",
              code: `<!doctype html>
<html lang="en">
  <body>
    <button id="btn">Click sound</button>
    <button id="mute">Mute</button>

    <script src="./pipiu.global.js"></script>
    <script>
      const { pipiu, attachSound, toggleMute } = window.Pipiu

      attachSound(document.getElementById("btn"), "click")
      document.getElementById("mute")?.addEventListener("click", () => {
        const muted = toggleMute()
        console.log("Muted:", muted)
      })
    </script>
  </body>
</html>`,
            },
          ]}
        />
      </section>
    </div>
  )
}
