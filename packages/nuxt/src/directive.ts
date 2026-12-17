import type { DirectiveBinding, ObjectDirective } from "vue"
import { attachSound, type SoundId, type SoundModule, type SoundOptions } from "@pipiu/core"
import { getSharedNuxtStore, isServer } from "./store"

export type SoundDirectiveValue =
  | SoundId
  | SoundModule
  | ({ id: SoundId; event?: string; spatialFromEvent?: boolean } & SoundOptions)
  | {
      sound: SoundId | SoundModule
      options?: SoundOptions
      event?: string
      spatialFromEvent?: boolean
    }

const cleanups = new WeakMap<HTMLElement, () => void>()

function bindDirective(el: HTMLElement, binding: DirectiveBinding<SoundDirectiveValue>) {
  if (isServer()) return
  cleanups.get(el)?.()
  cleanups.delete(el)
  const val = binding.value
  if (!val) return

  let target: SoundId | SoundModule
  let options: SoundOptions | undefined
  let eventName = binding.arg ?? "click"
  let spatialFromEvent = true

  if (typeof val === "string") {
    target = val
  } else if ("definition" in val) {
    target = val
  } else if ("sound" in val) {
    target = val.sound
    options = val.options
    if (val.event) eventName = val.event
    if (val.spatialFromEvent !== undefined) spatialFromEvent = val.spatialFromEvent
  } else {
    const { id, event, spatialFromEvent: useSpatial, ...rest } = val
    target = id
    options = rest
    if (event) eventName = event
    if (useSpatial !== undefined) spatialFromEvent = useSpatial
  }

  const detach = attachSound(el, target, {
    event: eventName,
    options,
    spatialFromEvent,
    engine: getSharedNuxtStore().engine,
  })
  cleanups.set(el, detach)
}

export const vSound: ObjectDirective<HTMLElement, SoundDirectiveValue> = {
  mounted: bindDirective,
  updated: bindDirective,
  unmounted(el) {
    cleanups.get(el)?.()
    cleanups.delete(el)
  },
  getSSRProps() {
    return {}
  },
}
