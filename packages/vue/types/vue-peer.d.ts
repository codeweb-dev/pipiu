/* eslint-disable @typescript-eslint/no-explicit-any */
declare module "vue" {
  export interface Ref<T = unknown> {
    value: T
  }

  export type ShallowRef<T = unknown> = Ref<T>

  export interface ComputedRef<T = unknown> {
    readonly value: T
  }

  export interface InjectionKey<T> extends symbol {
    readonly __type?: T
  }

  export interface EffectScope {
    active: boolean
  }

  export interface App {
    provide<T>(key: InjectionKey<T> | string | symbol, value: T): this
    directive(name: string, directive: ObjectDirective<any, any>): this
    component(name: string, component: unknown): this
    config: {
      globalProperties: Record<string, unknown>
    }
  }

  export interface Plugin<Options = unknown> {
    install(app: App, options?: Options): unknown
  }

  export interface DirectiveBinding<V = unknown> {
    value: V
    oldValue: V | null
    arg?: string
    modifiers: Record<string, boolean | undefined>
  }

  export interface ObjectDirective<T = HTMLElement, V = unknown> {
    mounted?: (el: T, binding: DirectiveBinding<V>) => void
    updated?: (el: T, binding: DirectiveBinding<V>) => void
    beforeUnmount?: (el: T, binding: DirectiveBinding<V>) => void
    unmounted?: (el: T, binding: DirectiveBinding<V>) => void
    getSSRProps?: (binding: DirectiveBinding<V>) => Record<string, unknown>
  }

  export type VNode = unknown

  export interface DefineComponent<Props = Record<string, unknown>> {
    new (): { $props: Props }
  }

  export function ref<T>(value: T): Ref<T>
  export function shallowRef<T>(value: T): ShallowRef<T>
  export function computed<T>(getter: () => T): ComputedRef<T>
  export function readonly<T extends object>(target: T): Readonly<T>
  export function inject<T>(key: InjectionKey<T> | string, defaultValue?: T): T
  export function provide<T>(key: InjectionKey<T> | string, value: T): void
  export function getCurrentScope(): EffectScope | undefined
  export function onScopeDispose(fn: () => void): void
  export function defineComponent<Props extends Record<string, any>>(
    options: any,
  ): DefineComponent<Props>
  export function h(
    type: unknown,
    props?: Record<string, unknown> | null,
    children?: unknown,
  ): VNode
}
