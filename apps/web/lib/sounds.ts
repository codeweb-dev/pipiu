import type { Preset, SoundId } from "pipiu"

export const playgroundHref = (id: SoundId) => `/playground/?sound=${id}`
export const playCode = (id: SoundId) => `await pipiu.play("${id}")`
export const buttonCode = (id: SoundId) => `import { pipiu } from "pipiu"

button.addEventListener("click", async () => {
  ${playCode(id)}
})`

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
