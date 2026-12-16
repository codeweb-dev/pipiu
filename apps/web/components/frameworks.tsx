"use client"

import { useState } from "react"
import { CodeBlock, CodeCopy, CodeFrame, Tabs, TabsContent, TabsList, TabsTrigger } from "@pipiu/ui"
import type { SoundId, SoundOptions } from "pipiu"
import { integrationExamples } from "../lib/sounds"

const languages = ["JavaScript", "TypeScript", "React"] as const

export function Frameworks({
  sound = "bubble",
  options = {},
}: {
  sound?: SoundId
  options?: SoundOptions
}) {
  const examples = integrationExamples(sound, options)
  const [language, setLanguage] = useState<(typeof languages)[number]>("JavaScript")
  const text = examples[language]

  return (
    <Tabs
      value={language}
      onValueChange={(value) => setLanguage(value as (typeof languages)[number])}
    >
      <CodeFrame
        className="rounded-2xl border-black/[0.06] bg-[#FAFAFA] shadow-none"
        header={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList
              aria-label="Integration"
              className="h-8 flex-wrap rounded-full bg-[#F3F3F3] p-0.5"
            >
              {languages.map((item) => (
                <TabsTrigger key={item} value={item} className="rounded-full px-3 text-[13px]">
                  {item}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="framework-copy flex flex-col items-end gap-1">
              <CodeCopy key={text} text={text} />
            </div>
          </div>
        }
      >
        {languages.map((item) => (
          <TabsContent key={item} value={item}>
            <CodeBlock label={item + " button example"} text={examples[item]} />
          </TabsContent>
        ))}
      </CodeFrame>
    </Tabs>
  )
}
