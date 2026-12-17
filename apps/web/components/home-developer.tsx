"use client"

import { PageSection, SectionHeader } from "@pipiu/ui"
import { CodeSnippetTabs, type CodeSnippetTab } from "./code-snippet-tabs"
import { SoundLink } from "./sound-link"

const developerTabs: readonly CodeSnippetTab[] = [
  {
    id: "JavaScript",
    label: "JavaScript",
    blockLabel: "JavaScript integration example",
    code: `// npm install @pipiu/core
import { pipiu, spatialFromInteraction } from "@pipiu/core"

button.addEventListener("click", (event) => {
  void pipiu.play("click", {
    spatial: spatialFromInteraction(event),
  })
})`,
  },
  {
    id: "React",
    label: "React",
    blockLabel: "React integration example",
    code: `// npm install @pipiu/core @pipiu/react
import { useSound } from "@pipiu/react"

function LikeButton() {
  const { play } = useSound("heart", { pitch: 1.05 })
  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      Like
    </button>
  )
}`,
  },
  {
    id: "Next.js",
    label: "Next.js",
    blockLabel: "Next.js integration example",
    code: `"use client"

// npm install @pipiu/core @pipiu/next
import { SoundButton } from "@pipiu/next"

export function SaveAction() {
  return (
    <SoundButton sound="success" soundOptions={{ pitch: 1.05 }}>
      Save changes
    </SoundButton>
  )
}`,
  },
  {
    id: "Vue",
    label: "Vue",
    blockLabel: "Vue integration example",
    code: `<!-- npm install @pipiu/core @pipiu/vue -->
<script setup lang="ts">
import { useSound } from "@pipiu/vue"

const { play } = useSound("bubble", { pitch: 1.1 })
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    Bubble
  </button>
</template>`,
  },
  {
    id: "Nuxt",
    label: "Nuxt",
    blockLabel: "Nuxt integration example",
    code: `<!-- npm install @pipiu/core @pipiu/nuxt -->
<script setup lang="ts">
import { SoundButton, usePipiuControls } from "@pipiu/nuxt"

const { muted, toggleMute } = usePipiuControls()
</script>

<template>
  <SoundButton sound="notification">Notify</SoundButton>
  <button type="button" @click="toggleMute">{{ muted ? "Unmute" : "Mute" }}</button>
</template>`,
  },
  {
    id: "HTML",
    label: "HTML",
    blockLabel: "HTML integration example",
    code: `<!-- Zero-build browser ES module via jsDelivr CDN -->
<button data-pipiu-sound="pop" data-pipiu-pitch="1.1">
  Pop
</button>

<script type="module">
  import { bindSounds } from "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs"

  bindSounds(document)
</script>`,
  },
  {
    id: "WAV export",
    label: "WAV export",
    blockLabel: "WAV export integration example",
    code: `// npm install @pipiu/core
import { exportWav } from "@pipiu/core"

const wav = await exportWav("bubble", { pitch: 1.15 })
const file = new Blob([wav], { type: "audio/wav" })`,
  },
]

export function HomeDeveloper() {
  return (
    <PageSection aria-labelledby="home-developer-heading">
      <SectionHeader
        headingId="home-developer-heading"
        title="Drop into your code."
        description="Trigger spatial UI cues in JavaScript, React, Next.js, Vue, Nuxt, or plain HTML, or render WAV files offline."
      />

      <CodeSnippetTabs
        tabs={developerTabs}
        ariaLabel="Code example"
        copyWrapperClassName="home-dev-copy"
        className="mt-6"
      />

      <div className="mt-5">
        <SoundLink cue="tap" href="/docs/" variant="default" arrow="right">
          Read the documentation
        </SoundLink>
      </div>
    </PageSection>
  )
}
