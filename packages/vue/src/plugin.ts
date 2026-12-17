import type { App, Plugin } from "vue"
import type { Configuration } from "@pipiu/core"
import { SoundButton } from "./components"
import { vSound } from "./directive"
import { createVueStore, PIPIU_KEY, type PipiuVueStore } from "./store"

export interface PipiuPluginOptions {
  defaults?: Partial<Configuration>
  registerComponents?: boolean
  registerDirective?: boolean
}

export function createPipiuPlugin(defaultOptions?: PipiuPluginOptions): Plugin<PipiuPluginOptions> {
  return {
    install(app: App, callOptions?: PipiuPluginOptions) {
      const options = { ...defaultOptions, ...callOptions }
      const store: PipiuVueStore = createVueStore(options.defaults)
      app.provide(PIPIU_KEY, store)
      app.config.globalProperties.$pipiu = store
      if (options.registerDirective !== false) {
        app.directive("sound", vSound)
      }
      if (options.registerComponents) {
        app.component("SoundButton", SoundButton)
      }
    },
  }
}

export const PipiuPlugin = /* @__PURE__ */ createPipiuPlugin()
