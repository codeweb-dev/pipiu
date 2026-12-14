import { afterEach, expect, test, vi } from "vitest"
import { createStore } from "../src/store"
import type { SoundId } from "../../core/src"

afterEach(() => vi.unstubAllGlobals())

test("listener preferences, SSR snapshot and a reusable lifecycle stay silent", async () => {
  const AudioContext = vi.fn()
  vi.stubGlobal("AudioContext", AudioContext)
  const store = createStore()
  const listener = vi.fn()
  const unsubscribe = store.subscribe(listener)
  expect(store.getServerSnapshot().configuration.volume).toBe(0.4)
  store.configure({ muted: true, volume: 0.2 })
  expect(await store.play("bubble")).toEqual({ status: "muted" })
  expect(store.getSnapshot().preview).toMatchObject({ id: "bubble", state: "muted" })
  expect(listener).toHaveBeenCalled()
  unsubscribe()
  listener.mockClear()
  store.dispose()
  expect(listener).not.toHaveBeenCalled()
  expect(store.getSnapshot()).toMatchObject({
    configuration: { muted: true, volume: 0.2 },
    preview: undefined,
  })
  expect(store.getServerSnapshot().configuration).toMatchObject({ muted: false, volume: 0.4 })
  expect(await store.play("click")).toEqual({ status: "muted" })
  store.configure({ muted: false })
  expect(store.getSnapshot().preview).toBeUndefined()
  expect(AudioContext).not.toHaveBeenCalled()
})

test("an obsolete result cannot overwrite the current selection or a disposed store", async () => {
  vi.stubGlobal("AudioContext", undefined)
  const store = createStore()
  const first = store.play("bubble")
  const latest = store.play("send")
  expect(await first).toEqual({ status: "cancelled" })
  expect(await latest).toEqual({ status: "unavailable" })
  expect(store.getSnapshot().preview).toMatchObject({ id: "send", state: "unavailable" })
  const pending = store.play("click")
  store.dispose()
  expect(await pending).toEqual({ status: "cancelled" })
  expect(store.getSnapshot().preview).toBeUndefined()
  await expect(store.play("missing" as SoundId)).rejects.toThrow()
  expect(store.getSnapshot().preview?.state).toBe("failed")
})
