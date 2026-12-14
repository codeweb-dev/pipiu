"use client"

import { useId, useRef, useState } from "react"
import { Button, CodeBlock, CodeCopy } from "@pipiu/ui"
import { buttonCode } from "../lib/sounds"

const examples = {
  JavaScript: buttonCode("bubble"),
  TypeScript: `import { pipiu, type SoundId } from "pipiu"

const sound: SoundId = "bubble"
button.addEventListener("click", async () => {
  const result = await pipiu.play(sound)
  if (result.status === "started") {
    await result.playback.finished
  }
})`,
  React: `import { PipiuProvider, usePipiu } from "@pipiu/react"

function SoundButton() {
  const { play } = usePipiu()
  return (
    <button onClick={() => void play("bubble")}>
      Play Bubble
    </button>
  )
}

export function App() {
  return (
    <PipiuProvider>
      <SoundButton />
    </PipiuProvider>
  )
}`,
}

const languages = Object.keys(examples) as (keyof typeof examples)[]

export function Frameworks() {
  const [index, setIndex] = useState(0)
  const id = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const text = examples[languages[index]!]
  return (
    <div className="panel">
      <div className="between">
        <div className="tabs" role="tablist" aria-label="Integration">
          {languages.map((language, i) => (
            <Button
              key={language}
              ref={(node) => {
                buttons.current[i] = node
              }}
              role="tab"
              id={id + "-tab-" + i}
              aria-controls={id + "-panel-" + i}
              aria-selected={i === index}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              onKeyDown={(event) => {
                const positions: Record<string, number> = {
                  ArrowLeft: (i + languages.length - 1) % languages.length,
                  ArrowRight: (i + 1) % languages.length,
                  Home: 0,
                  End: languages.length - 1,
                }
                const next = positions[event.key]
                if (next === undefined) return
                event.preventDefault()
                setIndex(next)
                buttons.current[next]?.focus()
              }}
            >
              {language}
            </Button>
          ))}
        </div>
        <div className="framework-copy">
          <CodeCopy key={text} text={text} />
        </div>
      </div>
      {languages.map((language, i) => (
        <div
          key={language}
          id={id + "-panel-" + i}
          role="tabpanel"
          aria-labelledby={id + "-tab-" + i}
          hidden={i !== index}
        >
          {i === index && <CodeBlock label={language + " button example"} text={text} />}
        </div>
      ))}
    </div>
  )
}
