import type { DocPageDefinition } from "./types.ts"
import { code, strong, term } from "./types.ts"

export const vueFrameworkPages: Record<"vue" | "nuxt", DocPageDefinition> = {
  vue: {
    id: "vue",
    title: "Vue",
    keywords: [
      "vue",
      "vue3",
      "composables",
      "createPipiuPlugin",
      "PipiuPlugin",
      "v-sound",
      "SoundButton",
      "useSound",
    ],
    description: [
      code("@pipiu/vue"),
      " ships Vue 3 composables (",
      code("useSound"),
      ", ",
      code("usePipiuControls"),
      ", ",
      code("usePipiu"),
      "), an app plugin (",
      code("createPipiuPlugin"),
      "), the declarative ",
      code("v-sound"),
      " directive, and ",
      code("SoundButton"),
      ".",
    ],
    blocks: [
      {
        type: "section",
        heading: "Overview & requirements",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("@pipiu/vue"),
              " integrates natively with Vue 3 reactivity (",
              code("ComputedRef"),
              " state, ",
              code("provide"),
              "/",
              code("inject"),
              ", and ",
              code("onScopeDispose"),
              " cleanup). Register the plugin once in ",
              code("src/main.ts"),
              " to enable ",
              code("v-sound"),
              " and share one reactive store across every component.",
            ],
          },
          {
            type: "list",
            items: [
              [strong("Vue:"), " ", code("^3.3.0")],
              [strong("Core peer dependency:"), " ", code("@pipiu/core ^0.1.0")],
              [strong("Package on npm:"), " ", code("@pipiu/vue@0.1.0")],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Installation",
        blocks: [
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/vue"],
            label: "Install Pipiu for Vue 3",
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/vue on npm",
                href: "https://www.npmjs.com/package/@pipiu/vue",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Project setup",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Register ",
              code("createPipiuPlugin"),
              " in ",
              code("src/main.ts"),
              ". By default, ",
              code("registerDirective"),
              " is ",
              code("true"),
              " (installing ",
              code("v-sound"),
              " globally) and ",
              code("registerComponents"),
              " is ",
              code("false"),
              " (set it to ",
              code("true"),
              " if you want ",
              code("<SoundButton>"),
              " registered globally without local imports):",
            ],
          },
          {
            type: "code",
            title: "src/main.ts",
            language: "ts",
            highlightLines: [2, 6, 7, 8, 9],
            code: `import { createApp } from "vue"
import { createPipiuPlugin } from "@pipiu/vue"
import App from "./App.vue"

const app = createApp(App)
app.use(
  createPipiuPlugin({
    defaults: { volume: 0.45, spatial: true },
    registerDirective: true,
    registerComponents: false,
  }),
)
app.mount("#app")`,
          },
        ],
      },
      { type: "demo", id: "vue" },
      {
        type: "section",
        heading: "Basic usage, directives & components",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("useSound()"),
              " inside ",
              code("<script setup>"),
              ", drop in ",
              code("<SoundButton>"),
              ", or attach the ",
              code("v-sound"),
              " directive directly to existing HTML elements:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Vue 3 integration examples",
            tabs: [
              {
                id: "composables",
                label: "Composables",
                language: "vue",
                filename: "src/components/SaveControl.vue",
                highlightLines: [2, 4, 5, 10],
                code: `<script setup lang="ts">
import { usePipiuControls, useSound } from "@pipiu/vue"

const { play, isPlaying } = useSound("success", { pitch: 1.05 })
const { muted, volume, toggleMute, setVolume } = usePipiuControls()
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    {{ isPlaying ? "Playing..." : "Save" }}
  </button>

  <button type="button" :aria-pressed="!muted" @click="toggleMute">
    {{ muted ? "Sound off" : "Sound on" }}
  </button>

  <input
    type="range"
    aria-label="Master volume"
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
                language: "vue",
                filename: "src/components/QuickActions.vue",
                highlightLines: [6, 7, 8, 9, 10],
                code: `<script setup lang="ts">
import { SoundButton } from "@pipiu/vue"
</script>

<template>
  <button v-sound="'click'" type="button">Simple click</button>
  <button v-sound="{ id: 'bubble', pitch: 1.2 }" type="button">High bubble</button>
  <button v-sound:pointerenter="'hover'" type="button">Hover cue</button>
  <button v-sound="{ sound: 'pop', options: { volume: 0.6 }, event: 'click' }" type="button">
    Nested options
  </button>
  <SoundButton sound="open">Open modal</SoundButton>
</template>`,
              },
              {
                id: "treeshake",
                label: "Single Sound",
                language: "vue",
                filename: "src/components/BubbleChip.vue",
                highlightLines: [2, 5],
                code: `<script setup lang="ts">
import { bubble } from "@pipiu/core/sounds/bubble"
import { useSound } from "@pipiu/vue"

const { play } = useSound(bubble)
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    Bubble
  </button>
</template>`,
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Global preferences & async feedback",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Hydrate ",
              code("localStorage"),
              " preferences inside ",
              code("onMounted"),
              " and watch reactive ",
              code("usePipiuControls()"),
              " refs. For async actions, play ",
              code("tap"),
              " inside the click event and trigger ",
              code("success"),
              " or ",
              code("error"),
              " once the Promise settles:",
            ],
          },
          {
            type: "code",
            title: "src/components/AsyncSubmit.vue",
            language: "vue",
            highlightLines: [5, 6, 13, 17, 20],
            code: `<script setup lang="ts">
import { ref } from "vue"
import { useSound } from "@pipiu/vue"

const { play: playTap } = useSound("tap")
const { play: playSuccess } = useSound("success")
const { play: playError } = useSound("error")
const saving = ref(false)

async function submit(event: MouseEvent) {
  saving.value = true
  const target = event.currentTarget as HTMLElement | null
  void playTap(undefined, target)

  try {
    await fetch("/api/save", { method: "POST" })
    void playSuccess(undefined, target)
  } catch {
    void playError(undefined, target)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <button type="button" :disabled="saving" @click="(e) => void submit(e)">
    {{ saving ? "Saving..." : "Submit" }}
  </button>
</template>`,
          },
        ],
      },
      {
        type: "section",
        heading: "Cleanup, SSR & common mistakes",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong("Automatic cleanup:"),
                " ",
                code("v-sound"),
                " detaches its event listeners automatically on ",
                code("unmounted"),
                ", and ",
                code("useSound"),
                " registers ",
                code("onScopeDispose"),
                " cleanup.",
              ],
              [
                strong("Remember .value in script:"),
                " ",
                code("muted"),
                ", ",
                code("volume"),
                ", ",
                code("spatial"),
                ", and ",
                code("isPlaying"),
                " are Vue ",
                code("ComputedRef"),
                " objects. Templates unwrap them automatically; inside ",
                code("<script setup>"),
                " read ",
                code("muted.value"),
                ".",
              ],
              [
                strong("Missing plugin registration for v-sound:"),
                " If you skip ",
                code("app.use(createPipiuPlugin())"),
                ", import ",
                code("vSound"),
                " locally (",
                code("import { vSound } from '@pipiu/vue'"),
                ") so ",
                code("<script setup>"),
                " recognizes ",
                code("v-sound"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Related documentation",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "Nuxt 3 & 4 guide",
                href: "/docs/#nuxt",
                docId: "nuxt",
                emphasized: true,
                arrow: "right",
              },
              {
                label: "Full API Reference",
                href: "/docs/#api-reference",
                docId: "api-reference",
              },
              {
                label: "Real-World Examples",
                href: "/docs/#examples",
                docId: "examples",
              },
            ],
          },
        ],
      },
    ],
  },

  nuxt: {
    id: "nuxt",
    title: "Nuxt",
    keywords: [
      "nuxt",
      "nuxt3",
      "nuxt4",
      "plugin",
      "createPipiuNuxtPlugin",
      "ssr",
      "hydration",
      "v-sound",
    ],
    description: [
      code("@pipiu/nuxt"),
      " is built for Nuxt 3 and Nuxt 4 ",
      term(
        "universal rendering",
        "Pages render on the server first and then hydrate in the browser; Pipiu defers AudioContext and localStorage until client hydration.",
      ),
      ". Server renders skip Web Audio and storage, client hydration restores preferences cleanly, and route changes stop active sounds automatically.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Overview & requirements",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("@pipiu/nuxt"),
              " ships an SSR-safe Nuxt plugin factory (",
              code("createPipiuNuxtPlugin"),
              ") and a zero-config plugin entry (",
              code("@pipiu/nuxt/plugin"),
              ") alongside Vue 3 composables, ",
              code("SoundButton"),
              ", and an SSR-safe ",
              code("v-sound"),
              " directive (",
              code("getSSRProps"),
              ").",
            ],
          },
          {
            type: "list",
            items: [
              [strong("Nuxt:"), " ", code("^3.0.0 || ^4.0.0")],
              [strong("Vue:"), " ", code("^3.3.0")],
              [
                strong("Packages:"),
                " ",
                code("@pipiu/core ^0.1.0"),
                " and ",
                code("@pipiu/nuxt@0.1.0"),
              ],
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Plugin registration in v0.1.0",
            content: [
              "Register ",
              code("@pipiu/nuxt"),
              " using a Nuxt plugin file (",
              code("plugins/pipiu.ts"),
              ") or the ",
              code("plugins"),
              " array in ",
              code("nuxt.config.ts"),
              " (",
              code('plugins: ["@pipiu/nuxt/plugin"]'),
              "). Do not place ",
              code('"@pipiu/nuxt"'),
              " inside the ",
              code("modules"),
              " array in v0.1.0.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Installation",
        blocks: [
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/nuxt"],
            label: "Install Pipiu for Nuxt 3 & 4",
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/nuxt on npm",
                href: "https://www.npmjs.com/package/@pipiu/nuxt",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Project setup (Nuxt plugin)",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Create ",
              code("plugins/pipiu.ts"),
              " (recommended when configuring default volume or ",
              code("storageKey"),
              "), or add ",
              code('"@pipiu/nuxt/plugin"'),
              " to ",
              code("plugins"),
              " in ",
              code("nuxt.config.ts"),
              " for zero-config defaults:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Nuxt plugin setup options",
            tabs: [
              {
                id: "plugin",
                label: "Custom plugin (Recommended)",
                language: "ts",
                filename: "plugins/pipiu.ts",
                highlightLines: [2, 5, 6, 7, 8],
                code: `import { defineNuxtPlugin } from "#app"
import { createPipiuNuxtPlugin } from "@pipiu/nuxt"

export default defineNuxtPlugin(
  createPipiuNuxtPlugin({
    defaults: { volume: 0.45, spatial: true },
    storageKey: "pipiu-preferences",
    stopOnRouteChange: true,
    registerDirective: true,
    registerComponents: false,
  }),
)`,
              },
              {
                id: "config",
                label: "Default plugin entry",
                language: "ts",
                filename: "nuxt.config.ts",
                highlightLines: [2],
                code: `export default defineNuxtConfig({
  plugins: ["@pipiu/nuxt/plugin"],
})`,
              },
            ],
          },
        ],
      },
      { type: "demo", id: "nuxt" },
      {
        type: "section",
        heading: "Page & component usage",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Import composables and components directly inside pages or components. Spatial positioning works automatically when passing the click ",
              code("event"),
              " to ",
              code("play()"),
              ", or using ",
              code("<SoundButton>"),
              " and ",
              code("v-sound"),
              ":",
            ],
          },
          {
            type: "code",
            title: "pages/index.vue",
            language: "vue",
            highlightLines: [2, 4, 5, 11, 14, 15],
            code: `<script setup lang="ts">
import { SoundButton, usePipiuControls, useSound } from "@pipiu/nuxt"

const { play: playNotify, isPlaying } = useSound("notification")
const { play: playSuccess } = useSound("success")
const { play: playError } = useSound("error")
const { muted, toggleMute } = usePipiuControls()

async function saveItem(event: MouseEvent) {
  const target = event.currentTarget as HTMLElement | null
  try {
    await $fetch("/api/items", { method: "POST" })
    void playSuccess(undefined, target)
  } catch {
    void playError(undefined, target)
  }
}
</script>

<template>
  <main class="flex flex-wrap items-center gap-3">
    <SoundButton sound="click">Tap</SoundButton>
    <button type="button" @click="(event) => void playNotify(undefined, event)">
      {{ isPlaying ? "Chime active" : "Trigger notification" }}
    </button>
    <button type="button" @click="(event) => void saveItem(event)">Save item</button>
    <button v-sound="'pop'" type="button">Directive cue</button>
    <button type="button" :aria-pressed="!muted" @click="toggleMute">
      {{ muted ? "Sound off" : "Sound on" }}
    </button>
  </main>
</template>`,
          },
        ],
      },
      {
        type: "section",
        heading: "SSR lifecycle & hydration safety",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Server pass:"),
                " ",
                code("isServer()"),
                " returns ",
                code("true"),
                ", ",
                code("v-sound"),
                " returns empty SSR props (",
                code("getSSRProps()"),
                "), and ",
                code("localStorage"),
                " is never read during SSR.",
              ],
              [
                strong("Post-hydration restore:"),
                " When ",
                code("storageKey"),
                " is provided, saved ",
                code("muted"),
                ", ",
                code("volume"),
                ", and ",
                code("spatial"),
                " preferences are restored inside Nuxt's ",
                code("app:mounted"),
                " hook—preventing SSR/client mismatch warnings.",
              ],
              [
                strong("Route cleanup:"),
                " With ",
                code("stopOnRouteChange: true"),
                " (the default), Nuxt's ",
                code("page:start"),
                " hook automatically stops active audio before navigating.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Common Nuxt mistakes",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong("Adding @pipiu/nuxt to modules instead of plugins:"),
                " In v0.1.0, register Pipiu via ",
                code("plugins/pipiu.ts"),
                " or ",
                code('plugins: ["@pipiu/nuxt/plugin"]'),
                " in ",
                code("nuxt.config.ts"),
                ".",
              ],
              [
                strong("Using .client.ts only when using v-sound in SSR templates:"),
                " Prefer ",
                code("plugins/pipiu.ts"),
                " (universal plugin) instead of ",
                code("plugins/pipiu.client.ts"),
                " so Vue's SSR compiler knows about the ",
                code("v-sound"),
                " directive during server rendering.",
              ],
              [
                strong("Calling play() during setup:"),
                " Always trigger playback inside browser click, keydown, or submit handlers; use ",
                code("isClient()"),
                " when guarding custom client-only Web Audio calls.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Related documentation",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "Vue 3 guide",
                href: "/docs/#vue",
                docId: "vue",
                emphasized: true,
                arrow: "right",
              },
              {
                label: "Full API Reference",
                href: "/docs/#api-reference",
                docId: "api-reference",
              },
              {
                label: "Troubleshooting SSR & hydration",
                href: "/docs/#troubleshooting",
                docId: "troubleshooting",
              },
            ],
          },
        ],
      },
    ],
  },
}
