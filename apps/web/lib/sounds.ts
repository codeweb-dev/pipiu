import type { Preset, SoundId, SoundOptions } from "pipiu"

export const playgroundHref = (id: SoundId) => `/playground/?sound=${id}`
export const playCode = (id: SoundId) => `await pipiu.play("${id}")`
export const buttonCode = (id: SoundId) => `import { pipiu } from "pipiu"

button.addEventListener("click", async () => {
  ${playCode(id)}
})`

export function integrationExamples(id: SoundId, options: SoundOptions) {
  const optionsCode = JSON.stringify(options, null, 2)
  const preset = JSON.stringify(id)
  const edited = Object.keys(options).length > 0
  const inline = (indent: string) =>
    edited ? ", " + optionsCode.replaceAll("\n", "\n" + indent) : ""
  const handler = (call: string) => `
const button = document.querySelector("#sound-button")
button?.addEventListener("click", async () => {
  const result = await pipiu.play(${call})
  if (result.status === "started") {
    await result.playback.finished
  }
})`
  return {
    JavaScript: `import { pipiu } from "pipiu"
${handler(preset + inline("  "))}`,
    TypeScript: `import { pipiu, type SoundId${edited ? ", type SoundOptions" : ""} } from "pipiu"

const sound: SoundId = ${preset}
${edited ? `const options: SoundOptions = ${optionsCode}\n` : ""}${handler(edited ? "sound, options" : "sound")}`,
    React: `import { PipiuProvider, usePipiu } from "@pipiu/react"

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
