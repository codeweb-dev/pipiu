"use client"

import { useRef, useState } from "react"
import { ArrowRight, CodeBlock, Tabs, TabsContent, TabsList, TabsTrigger } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { SiteCopy } from "./site-copy"
import { SoundLink } from "./sound-link"

const snippets = {
  JavaScript: `import { pipiu, spatialFromScreen } from "pipiu"

button.addEventListener("click", (event) => {
  void pipiu.play("click", {
    spatial: spatialFromScreen(event),
  })
})`,
  React: `import { usePipiu } from "@pipiu/react"

function LikeButton() {
  const { play } = usePipiu()
  return (
    <button onClick={() => void play("heart", { pitch: 1.05 })}>
      Like
    </button>
  )
}`,
  "WAV export": `import { exportWav } from "pipiu"

const wav = await exportWav("bubble", { pitch: 1.15 })
const file = new Blob([wav], { type: "audio/wav" })`,
} as const

const languages = ["JavaScript", "React", "WAV export"] as const

export function HomeDeveloper() {
  const [language, setLanguage] = useState<(typeof languages)[number]>("JavaScript")
  const listRef = useRef<HTMLDivElement>(null)
  const { playUi } = useUiSound()
  const code = snippets[language]

  function handleLanguageChange(value: string) {
    setLanguage(value as (typeof languages)[number])
    const activeTab = listRef.current?.querySelector<HTMLElement>(`[data-state="active"]`)
    playUi("select", activeTab ?? listRef.current)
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
        Trigger spatial UI cues from any event handler or React component, or render WAV files
        offline.
      </p>

      <Tabs value={language} onValueChange={handleLanguageChange} className="mt-6">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <TabsList
            ref={listRef}
            aria-label="Code example"
            className="h-auto gap-3.5 bg-transparent p-0"
          >
            {languages.map((item) => (
              <TabsTrigger
                key={item}
                value={item}
                className="h-auto flex-none rounded-none border-0 bg-transparent p-0 text-muted-foreground shadow-none hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-none"
              >
                {item}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="home-dev-copy flex flex-col items-end gap-1">
            <SiteCopy key={code} text={code} />
          </div>
        </div>

        {languages.map((item) => (
          <TabsContent key={item} value={item}>
            <CodeBlock
              label={`${item} integration example`}
              text={snippets[item]}
              className="rounded-2xl border border-black/[0.06] bg-[#F6F6F7] px-5 py-4"
            />
          </TabsContent>
        ))}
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
