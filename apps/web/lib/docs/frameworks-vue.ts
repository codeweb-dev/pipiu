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
      " provides Vue 3 composables (",
      code("useSound"),
      ", ",
      code("usePipiuControls"),
      ", ",
      code("usePipiu"),
      "), an app plugin, ",
      code("v-sound"),
      ", and ",
      code("SoundButton"),
      ".",
    ],
    blocks: [
      {
        type: "section",
        heading: "Installation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Requires ",
              code("vue ^3.3"),
              " and ",
              code("@pipiu/core ^0.1.0"),
              ". Reactive state uses Vue ",
              code("ComputedRef"),
              " with automatic ",
              code("onScopeDispose"),
              " cleanup.",
            ],
          },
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
        heading: "Setup",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Register ",
              code("createPipiuPlugin"),
              " in ",
              code("src/main.ts"),
              ". By default ",
              code("v-sound"),
              " registers globally; set ",
              code("registerComponents: true"),
              " to also register ",
              code("<SoundButton>"),
              " globally:",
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
        heading: "Basic usage",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("useSound()"),
              " in ",
              code("<script setup>"),
              ", drop in ",
              code("<SoundButton>"),
              ", or attach ",
              code("v-sound"),
              " to any element:",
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
                label: "Single sound",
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
        heading: "Async feedback",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Play ",
              code("tap"),
              " inside the click event to unlock audio, then trigger ",
              code("success"),
              " or ",
              code("error"),
              " once the request settles:",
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
        heading: "Cleanup & common mistakes",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Automatic cleanup:"),
                " ",
                code("v-sound"),
                " removes listeners on ",
                code("unmounted"),
                ", and ",
                code("useSound"),
                " cleans up on scope dispose.",
              ],
              [
                strong("Use .value in script:"),
                " ",
                code("muted"),
                ", ",
                code("volume"),
                ", ",
                code("spatial"),
                ", and ",
                code("isPlaying"),
                " are ",
                code("ComputedRef"),
                "s. Read ",
                code("muted.value"),
                " inside ",
                code("<script setup>"),
                ".",
              ],
              [
                strong("Using v-sound without the plugin:"),
                " Import ",
                code("vSound"),
                " locally (",
                code('import { vSound } from "@pipiu/vue"'),
                ") if you skip ",
                code("app.use(createPipiuPlugin())"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Related",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "Nuxt guide",
                href: "/docs/#nuxt",
                docId: "nuxt",
                emphasized: true,
                arrow: "right",
              },
              { label: "API Reference", href: "/docs/#api-reference", docId: "api-reference" },
              { label: "Real-World Examples", href: "/docs/#examples", docId: "examples" },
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
      " brings SSR-safe ",
      term(
        "universal rendering",
        "Pages render on the server first and hydrate in the browser. Pipiu defers AudioContext and localStorage until mount.",
      ),
      ", preference persistence, and route-change audio cleanup to Nuxt 3 and 4.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Installation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Requires Nuxt ",
              code("3 or 4"),
              ", Vue ",
              code("^3.3"),
              ", and ",
              code("@pipiu/core ^0.1.0"),
              ".",
            ],
          },
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/nuxt"],
            label: "Install Pipiu for Nuxt 3 & 4",
          },
          {
            type: "callout",
            tone: "note",
            title: "Plugin registration in v0.1.0",
            content: [
              "Register ",
              code("@pipiu/nuxt"),
              " through a plugin file (",
              code("plugins/pipiu.ts"),
              ") or ",
              code('plugins: ["@pipiu/nuxt/plugin"]'),
              " in ",
              code("nuxt.config.ts"),
              ". Direct ",
              code("modules"),
              " registration is not supported in v0.1.0.",
            ],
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
        heading: "Setup (Nuxt plugin)",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Create ",
              code("plugins/pipiu.ts"),
              " to configure defaults and ",
              code("storageKey"),
              ", or register ",
              code('"@pipiu/nuxt/plugin"'),
              " in ",
              code("nuxt.config.ts"),
              ":",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Nuxt plugin setup options",
            tabs: [
              {
                id: "plugin",
                label: "Custom plugin",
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
                label: "Default entry",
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
              "Import composables and components in any page. Pass the click ",
              code("event"),
              " to ",
              code("play()"),
              ", or use ",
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
        heading: "SSR lifecycle & common mistakes",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Post-hydration restore:"),
                " ",
                code("storageKey"),
                " preferences load inside Nuxt's ",
                code("app:mounted"),
                " hook to prevent hydration mismatches.",
              ],
              [
                strong("Route cleanup:"),
                " With ",
                code("stopOnRouteChange: true"),
                " (default), active sounds stop automatically on ",
                code("page:start"),
                ".",
              ],
              [
                strong("Use a universal plugin:"),
                " Name your file ",
                code("plugins/pipiu.ts"),
                " (not ",
                code(".client.ts"),
                ") so SSR templates recognize ",
                code("v-sound"),
                ".",
              ],
              [
                strong("Register in plugins, not modules:"),
                " In v0.1.0, always use ",
                code("plugins/pipiu.ts"),
                " or ",
                code('plugins: ["@pipiu/nuxt/plugin"]'),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Related",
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
              { label: "API Reference", href: "/docs/#api-reference", docId: "api-reference" },
              {
                label: "Troubleshooting",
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
