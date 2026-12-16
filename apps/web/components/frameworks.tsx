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
        header={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList aria-label="Integration" className="h-auto min-h-9 flex-wrap">
              {languages.map((item) => (
                <TabsTrigger key={item} value={item}>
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
