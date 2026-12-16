"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowRight,
  CodeBlock,
  CodeFrame,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { SiteCopy } from "./site-copy"
import { SoundLink } from "./sound-link"

const snippets = {
  JavaScript: `import { pipiu, spatialFromInteraction } from "pipiu"

button.addEventListener("click", (event) => {
  void pipiu.play("click", {
    spatial: spatialFromInteraction(event),
  })
})`,
  React: `import { useSound } from "@pipiu/react"

function LikeButton() {
  const { play } = useSound("heart", { pitch: 1.05 })
  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      Like
    </button>
  )
}`,
  "Next.js": `"use client"

import { SoundButton } from "@pipiu/next"

export function SaveAction() {
  return (
    <SoundButton sound="success" soundOptions={{ pitch: 1.05 }}>
      Save changes
    </SoundButton>
  )
}`,
  Vue: `<script setup lang="ts">
import { useSound } from "@pipiu/vue"

const { play } = useSound("bubble", { pitch: 1.1 })
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    Bubble
  </button>
</template>`,
  Nuxt: `<script setup lang="ts">
import { SoundButton, usePipiuControls } from "@pipiu/nuxt"

const { muted, toggleMute } = usePipiuControls()
</script>

<template>
  <SoundButton sound="notification">Notify</SoundButton>
  <button type="button" @click="toggleMute">{{ muted ? "Unmute" : "Mute" }}</button>
</template>`,
  HTML: `<button data-pipiu-sound="pop" data-pipiu-pitch="1.1">
  Pop
</button>

<script type="module">
  import { bindSounds } from "./pipiu.mjs"

  bindSounds(document)
</script>`,
  "WAV export": `import { exportWav } from "pipiu"

const wav = await exportWav("bubble", { pitch: 1.15 })
const file = new Blob([wav], { type: "audio/wav" })`,
} as const

const languages = ["JavaScript", "React", "Next.js", "Vue", "Nuxt", "HTML", "WAV export"] as const

export function HomeDeveloper() {
  const [language, setLanguage] = useState<(typeof languages)[number]>("JavaScript")
  const [fade, setFade] = useState({ left: false, right: true })
  const railRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const { playUi } = useUiSound()
  const code = snippets[language]

  const syncFade = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const left = rail.scrollLeft > 4
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
  }, [])

  useEffect(() => {
    syncFade()
    const rail = railRef.current
    if (!rail || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(syncFade)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [syncFade])

  function handleLanguageChange(value: string) {
    setLanguage(value as (typeof languages)[number])
    const index = languages.indexOf(value as (typeof languages)[number])
    const nextTab =
      index >= 0 ? (listRef.current?.children.item(index) as HTMLElement | null) : null
    const rail = railRef.current
    if (nextTab && rail) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const padding = 8
      const railRect = rail.getBoundingClientRect()
      const tabRect = nextTab.getBoundingClientRect()
      const tabLeft = tabRect.left - railRect.left + rail.scrollLeft
      const tabRight = tabLeft + tabRect.width
      let nextLeft: number | null = null
      if (tabLeft < rail.scrollLeft + padding) {
        nextLeft = tabLeft - padding
      } else if (tabRight > rail.scrollLeft + rail.clientWidth - padding) {
        nextLeft = tabRight - rail.clientWidth + padding
      }
      if (nextLeft !== null) {
        const maxLeft = Math.max(0, rail.scrollWidth - rail.clientWidth)
        rail.scrollTo({
          left: Math.min(Math.max(0, nextLeft), maxLeft),
          behavior: reduced ? "auto" : "smooth",
        })
      }
    }
    playUi("select", nextTab ?? listRef.current)
  }

  return (
    <section
      aria-labelledby="home-developer-heading"
      className="mt-16 border-t border-black/[0.06] pt-14 sm:mt-20 sm:pt-16"
    >
      <h2 id="home-developer-heading" className="text-foreground">
        Drop into your code.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Trigger spatial UI cues in JavaScript, React, Next.js, Vue, Nuxt, or plain HTML, or render
        WAV files offline.
      </p>

      <Tabs value={language} onValueChange={handleLanguageChange} className="mt-6">
        <CodeFrame
          className="rounded-2xl border-black/[0.07] bg-[#FAFAFA] shadow-none"
          header={
            <div className="flex items-center justify-between gap-2">
              <div className="relative min-w-0 max-w-[260px] flex-1 overflow-clip rounded-full bg-[#F3F3F3] sm:max-w-[340px]">
                <div
                  ref={railRef}
                  onScroll={syncFade}
                  className="sounds-filter-rail flex w-full overflow-x-auto p-0.5"
                >
                  <TabsList
                    ref={listRef}
                    aria-label="Code example"
                    className="min-h-9 w-max max-w-none flex-nowrap justify-start rounded-none bg-transparent p-0"
                  >
                    {languages.map((item) => (
                      <TabsTrigger
                        key={item}
                        value={item}
                        className="flex-none shrink-0 rounded-full px-3 whitespace-nowrap"
                      >
                        {item}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#F3F3F3] via-[#F3F3F3]/80 to-transparent transition-opacity duration-150",
                    fade.left ? "opacity-100" : "opacity-0",
                  )}
                />
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#F3F3F3] via-[#F3F3F3]/80 to-transparent transition-opacity duration-150",
                    fade.right ? "opacity-100" : "opacity-0",
                  )}
                />
              </div>
              <div className="home-dev-copy flex shrink-0 flex-col items-end gap-1">
                <SiteCopy key={code} text={code} label="Copy" />
              </div>
            </div>
          }
        >
          {languages.map((item) => (
            <TabsContent key={item} value={item}>
              <CodeBlock label={`${item} integration example`} text={snippets[item]} />
            </TabsContent>
          ))}
        </CodeFrame>
      </Tabs>

      <div className="mt-5">
        <SoundLink
          cue="tap"
          href="/docs/"
          className="group inline-flex w-fit items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          Read the documentation
          <ArrowRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
            aria-hidden="true"
          />
        </SoundLink>
      </div>
    </section>
  )
}
