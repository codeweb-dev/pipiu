import { createPipiuNuxtPlugin, type PipiuNuxtPlugin, type PipiuNuxtPluginOptions } from "./plugin"

export type PipiuNuxtModuleOptions = PipiuNuxtPluginOptions

export const pipiuNuxtModule = {
  meta: {
    name: "@pipiu/nuxt",
    configKey: "pipiu",
    compatibility: {
      nuxt: "^3.0.0 || ^4.0.0",
    },
  },
  defaults: {
    stopOnRouteChange: true,
    registerDirective: true,
    registerComponents: false,
  } satisfies PipiuNuxtModuleOptions,
  createPlugin(options?: PipiuNuxtModuleOptions): PipiuNuxtPlugin {
    return createPipiuNuxtPlugin({ ...this.defaults, ...options })
  },
}
