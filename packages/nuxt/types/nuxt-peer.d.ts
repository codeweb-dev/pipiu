declare module "nuxt" {
  import type { App } from "vue"

  export interface NuxtApp {
    vueApp: App
    provide?: (name: string, value: unknown) => void
    hook?: (name: string, cb: (...args: unknown[]) => void) => () => void
    $pipiu?: unknown
  }

  export type NuxtPlugin = (nuxtApp: NuxtApp) => void

  export function defineNuxtPlugin(plugin: NuxtPlugin): NuxtPlugin
}

declare module "#app" {
  export * from "nuxt"
}
