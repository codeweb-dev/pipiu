"use client"

import { useState } from "react"
import { CodeBlock, CodeCopy, CodeFrame, Tabs, TabsContent, TabsList, TabsTrigger } from "@pipiu/ui"
import type { SoundId, SoundOptions } from "pipiu"
import { integrationExamples } from "../lib/sounds"

const languages = ["JavaScript", "TypeScript", "React"] as const

export function Frameworks({
  sound = "bubble",
  options = {},
  variant = "card",
}: {
  sound?: SoundId
  options?: SoundOptions
  variant?: "card" | "minimal"
}) {
  const examples = integrationExamples(sound, options)
  const [language, setLanguage] = useState<(typeof languages)[number]>("JavaScript")
  const text = examples[language]

  if (variant === "minimal") {
    return (
      <Tabs
        value={language}
        onValueChange={(value) => setLanguage(value as (typeof languages)[number])}
      >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <TabsList aria-label="Integration" className="h-auto gap-3.5 bg-transparent p-0">
            {languages.map((item) => (
              <TabsTrigger
                key={item}
                value={item}
                className="h-auto flex-none rounded-none border-0 bg-transparent p-0 font-sans text-[13.5px] font-normal text-muted-foreground shadow-none hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:font-medium data-[state=active]:text-foreground data-[state=active]:shadow-none"
              >
                {item}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="framework-copy flex flex-col items-end gap-1">
            <CodeCopy key={text} text={text} />
          </div>
        </div>
        {languages.map((item) => (
          <TabsContent key={item} value={item}>
            <CodeBlock
              label={item + " button example"}
              text={examples[item]}
              className="rounded-2xl border-0 bg-[#F6F6F7] px-5 py-4 text-[13.5px] leading-[1.65]"
            />
          </TabsContent>
        ))}
      </Tabs>
    )
  }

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
