import type { Preset, SoundId, SoundOptions } from "@pipiu/core"

export const playgroundHref = (id: SoundId) => `/playground/?sound=${id}`
export function playCode(id: SoundId, pitchOrOptions?: number | SoundOptions) {
  if (typeof pitchOrOptions === "number") {
    return `await pipiu.play("${id}"${pitchOrOptions === 1 ? "" : `, { pitch: ${pitchOrOptions} }`})`
  }
  if (pitchOrOptions && Object.keys(pitchOrOptions).length > 0) {
    return `await pipiu.play("${id}", ${JSON.stringify(pitchOrOptions)})`
  }
  return `await pipiu.play("${id}")`
}
const onClick = `document.querySelector("#sound-button")
  ?.addEventListener("click", play)`

export const buttonCode = (id: SoundId, pitch = 1) => `import { pipiu } from "@pipiu/core"

async function play() {
  ${playCode(id, pitch)}
}

${onClick}`

export function integrationExamples(id: SoundId, options: SoundOptions) {
  const optionsCode = JSON.stringify(options, null, 2)
  const preset = JSON.stringify(id)
  const edited = Object.keys(options).length > 0
  const inline = (indent: string) =>
    edited ? ", " + optionsCode.replaceAll("\n", "\n" + indent) : ""
  const handler = (call: string) => `
async function play() {
  const result =
    await pipiu.play(${call})
  if (result.status === "started") {
    await result.playback.finished
  }
}

${onClick}`
  return {
    JavaScript: `// npm install @pipiu/core
import { pipiu } from "@pipiu/core"
${handler(preset + inline("    "))}`,
    TypeScript: `// npm install @pipiu/core
import { pipiu, type SoundId${edited ? ", type SoundOptions" : ""} } from "@pipiu/core"

const sound: SoundId = ${preset}
${edited ? `const options: SoundOptions = ${optionsCode}\n` : ""}${handler(edited ? "sound, options" : "sound")}`,
    React: `// npm install @pipiu/core @pipiu/react
import { PipiuProvider, usePipiu } from "@pipiu/react"

function SoundButton() {
  const { play } = usePipiu()
  function preview() {
    void play(${preset}${inline("    ")})
  }
  return <button onClick={preview}>Play sound</button>
}

export function App() {
  return (
    <PipiuProvider>
      <SoundButton />
    </PipiuProvider>
  )
}`,
    "Next.js": `"use client"

// npm install @pipiu/core @pipiu/next
import { SoundButton } from "@pipiu/next"

export function PlayAction() {
  return (
    <SoundButton
      sound={${preset}}${
        edited ? `\n      soundOptions={${optionsCode.replaceAll("\n", "\n      ")}}` : ""
      }
    >
      Play sound
    </SoundButton>
  )
}`,
    Vue: `<!-- npm install @pipiu/core @pipiu/vue -->
<script setup lang="ts">
import { useSound } from "@pipiu/vue"

const { play } = useSound(${preset}${inline("")})
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    Play sound
  </button>
</template>`,
    Nuxt: `<!-- npm install @pipiu/core @pipiu/nuxt -->
<script setup lang="ts">
import { useSound } from "@pipiu/nuxt"

const { play } = useSound(${preset}${inline("")})
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    Play sound
  </button>
</template>`,
    HTML: `<!-- Copy dist/browser/pipiu.mjs from the @pipiu/core package (or load from an npm CDN once 0.1.0 is published) -->
<button id="sound-button">Play sound</button>

<script type="module">
  import { pipiu } from "./pipiu.mjs"

  document.querySelector("#sound-button")?.addEventListener("click", () => {
    void pipiu.play(${preset}${inline("    ")})
  })
</script>`,
  }
}

export function searchSounds(sounds: readonly Preset[], query: string, category: string) {
  const term = query.trim().toLowerCase()
  return sounds.filter(
    (sound) =>
      (!category || sound.category === category) &&
      [sound.id, sound.name, sound.description, sound.category, ...sound.tags].some((part) =>
        part.toLowerCase().includes(term),
      ),
  )
}
