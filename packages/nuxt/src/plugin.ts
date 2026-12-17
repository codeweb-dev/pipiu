import type { App } from "vue"
import type { Configuration } from "@pipiu/core"
import { SoundButton } from "./components"
import { vSound } from "./directive"
import { createNuxtStore, isClient, PIPIU_KEY } from "./store"

export interface PipiuNuxtApp {
  vueApp: App
  provide?: (name: string, value: unknown) => void
  hook?: (name: "app:mounted" | "page:start", cb: () => void) => unknown
  $pipiu?: unknown
}

export type PipiuNuxtPlugin = (nuxtApp: PipiuNuxtApp) => void

export interface PipiuNuxtPluginOptions {
  defaults?: Partial<Configuration>
  storageKey?: string
  stopOnRouteChange?: boolean
  registerComponents?: boolean
  registerDirective?: boolean
}

function readStoredConfig(storageKey: string): Partial<Configuration> | undefined {
  if (!isClient()) return undefined
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as Partial<Configuration>
    const patch: Partial<Configuration> = {}
    if (typeof parsed.muted === "boolean") patch.muted = parsed.muted
    if (
      typeof parsed.volume === "number" &&
      Number.isFinite(parsed.volume) &&
      parsed.volume >= 0 &&
      parsed.volume <= 1
    ) {
      patch.volume = parsed.volume
    }
    if (typeof parsed.spatial === "boolean") patch.spatial = parsed.spatial
    return Object.keys(patch).length > 0 ? patch : undefined
  } catch {
    return undefined
  }
}

function writeStoredConfig(storageKey: string, config: Configuration) {
  if (!isClient()) return
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        muted: config.muted,
        volume: config.volume,
        spatial: config.spatial,
      }),
    )
  } catch {
    /* Storage may be unavailable in private browsing or restricted contexts. */
  }
}

export function createPipiuNuxtPlugin(options: PipiuNuxtPluginOptions = {}): PipiuNuxtPlugin {
  return (nuxtApp: PipiuNuxtApp) => {
    const store = createNuxtStore(options.defaults)
    nuxtApp.vueApp.provide(PIPIU_KEY, store)
    nuxtApp.vueApp.config.globalProperties.$pipiu = store
    nuxtApp.provide?.("pipiu", store)

    if (options.registerDirective !== false) {
      nuxtApp.vueApp.directive("sound", vSound)
    }
    if (options.registerComponents) {
      nuxtApp.vueApp.component("SoundButton", SoundButton)
    }

    if (isClient()) {
      const storageKey = options.storageKey
      const hydrateStorage = () => {
        if (!storageKey) return
        const stored = readStoredConfig(storageKey)
        if (stored) store.configure(stored)
        store.engine.subscribe((next) => writeStoredConfig(storageKey, next))
      }

      if (typeof nuxtApp.hook === "function") {
        if (storageKey) {
          nuxtApp.hook("app:mounted", hydrateStorage)
        }
        if (options.stopOnRouteChange !== false) {
          nuxtApp.hook("page:start", () => store.stop())
        }
      } else if (storageKey) {
        queueMicrotask(hydrateStorage)
      }
    }
  }
}
