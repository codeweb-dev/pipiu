import { validate, type Definition } from "./definition"
import { settings, type SoundOptions } from "./settings"

export function resolveDefinition(sound: Definition, options: SoundOptions = {}) {
  const config = settings(sound.defaults, options)
  if (config.waveform && !sound.parameters.waveform)
    throw new TypeError("Noise has no oscillator waveform")
  return { sound, config }
}

export function registry<Id extends string>(sounds: readonly (Definition & { id: Id })[]) {
  const ids = sounds.map((sound) => {
    validate(sound)
    return sound.id
  })
  if (new Set(ids).size !== ids.length) throw new RangeError("Duplicate sound ID")
  return (id: Id, options: SoundOptions) => {
    const sound = sounds[ids.indexOf(id)]
    if (!sound) throw new RangeError("Unknown sound ID: " + String(id))
    return resolveDefinition(sound, options)
  }
}
