import { createEngine } from "../engine/create"
import type { Definition } from "../engine/definition"
import type { PlayResult } from "../engine/playback"
import { resolveDefinition } from "../engine/registry"
import { createRuntime, sharedRuntime } from "../engine/runtime"
import type { Configuration, Settings, SoundOptions } from "../engine/settings"
import { exportSoundDefinitionWav, renderSoundDefinition, type SampleRate } from "../export/audio"

export interface SoundModule<Id extends string = string> {
  readonly id: Id
  readonly name: string
  readonly description: string
  readonly category: string
  readonly tags: readonly string[]
  readonly defaults: Readonly<Settings>
  readonly spatial: { readonly label: string }
  readonly definition: Definition & { readonly id: Id }
  play(options?: SoundOptions): Promise<PlayResult>
  render(options?: SoundOptions, sampleRate?: SampleRate): Promise<AudioBuffer>
  exportWav(options?: SoundOptions, sampleRate?: SampleRate): Promise<ArrayBuffer>
}

export function defineSound<Id extends string>(
  definition: Definition & { readonly id: Id },
): SoundModule<Id> {
  return Object.freeze({
    id: definition.id,
    name: definition.name,
    description: definition.description,
    category: definition.category,
    tags: Object.freeze([...definition.tags]),
    defaults: Object.freeze({ ...definition.defaults }),
    spatial: Object.freeze({ label: definition.spatial?.label ?? "Centered" }),
    definition,
    play(options?: SoundOptions) {
      return sharedRuntime.playDefinition(definition, options)
    },
    render(options?: SoundOptions, sampleRate?: SampleRate) {
      return renderSoundDefinition(definition, options, sampleRate)
    },
    exportWav(options?: SoundOptions, sampleRate?: SampleRate) {
      return exportSoundDefinitionWav(definition, options, sampleRate)
    },
  })
}

export function playSound(sound: SoundModule | Definition, options?: SoundOptions) {
  if ("definition" in sound) return sound.play(options)
  return sharedRuntime.playDefinition(sound, options)
}

export function createSoundPlayer<const T extends readonly SoundModule[]>(
  sounds: T,
  initialConfig?: Partial<Configuration>,
) {
  type ModuleId = T[number]["id"]
  const map = new Map<string, SoundModule>(sounds.map((sound) => [sound.id, sound]))
  const runtime = createRuntime(initialConfig)
  return createEngine<ModuleId>((id, options) => {
    const mod = map.get(id)
    if (!mod) throw new RangeError("Unknown sound ID: " + String(id))
    return resolveDefinition(mod.definition, options)
  }, runtime)
}
