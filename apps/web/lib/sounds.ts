import type { Preset, SoundId, SoundOptions } from "pipiu"

export const playgroundHref = (id: SoundId) => `/playground/?sound=${id}`
export const playCode = (id: SoundId, pitch = 1) =>
  `await pipiu.play("${id}"${pitch === 1 ? "" : `, { pitch: ${pitch} }`})`
const onClick = `document.querySelector("#sound-button")
  ?.addEventListener("click", play)`

export const buttonCode = (id: SoundId, pitch = 1) => `import { pipiu } from "pipiu"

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
    JavaScript: `import { pipiu } from "pipiu"
${handler(preset + inline("    "))}`,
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
