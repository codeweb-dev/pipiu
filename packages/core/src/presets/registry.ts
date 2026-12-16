import { registry } from "../engine/registry"
import { bounds } from "../engine/settings"
import { communication } from "./communication"
import { controls } from "./controls"
import { delight } from "./delight"
import { feedback } from "./feedback"
import { interaction } from "./interaction"
import { navigation } from "./navigation"

const sounds = [
  ...interaction,
  ...feedback,
  ...navigation,
  ...controls,
  ...delight,
  ...communication,
]
export const resolve = registry(sounds)
for (const pair of Object.values(bounds)) Object.freeze(pair)
const parameters = Object.freeze({
  ...bounds,
  waveform: Object.freeze(["sine", "triangle"] as const),
})

export const catalog = Object.freeze(
  sounds.map(({ id, name, description, tags, category, defaults, spatial }) =>
    Object.freeze({
      id,
      name,
      description,
      category,
      tags: Object.freeze(tags),
      defaults: Object.freeze(defaults),
      parameters,
      spatial: Object.freeze({ label: spatial?.label ?? "Centered" }),
    }),
  ),
)

export type Preset = (typeof catalog)[number]
export type SoundId = Preset["id"]
