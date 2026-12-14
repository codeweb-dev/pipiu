import { type Playback, type PlayResult, type SoundOptions } from "../../packages/core/src"
import {
  createDiagnostics,
  diagnostics,
  resolve,
  type SoundId,
} from "../../packages/core/src/presets/diagnostics"
import { render } from "../../packages/core/src/engine/schedule"

const pipiu = createDiagnostics()

// Only the local review bundle exposes these to the browser tests.
export { pipiu, render, resolve, diagnostics }

const input = (id: string) => document.querySelector<HTMLInputElement>("#" + id)!
const button = (id: string) => document.querySelector<HTMLButtonElement>("#" + id)!
const menu = document.querySelector("select")!
const canvas = document.querySelector("canvas")!
const peak = document.querySelector("#peak")!
const pause = button("pause")
const replay = button("replay")
let last: Playback | undefined
let revision = 0

function update(message?: string) {
  const state = last?.state
  pause.disabled = state !== "playing" && state !== "paused"
  pause.textContent = state === "paused" ? "Resume" : "Pause"
  replay.disabled = !last
  const { muted, volume } = pipiu.configuration
  const label = muted
    ? "Preview muted"
    : !volume
      ? "Preview volume is zero"
      : (message ?? state ?? "Ready")
  document.querySelector("#status")!.textContent = label + " · Active voices " + pipiu.activeCount
}

async function inspect(id: SoundId, options: SoundOptions) {
  const ticket = ++revision
  try {
    const buffer = await render(resolve(id, options), 44100)
    if (ticket !== revision) return
    const data = buffer.getChannelData(0)
    const ctx = canvas.getContext("2d")!
    ctx.clearRect(0, 0, 800, 96)
    ctx.fillStyle = getComputedStyle(canvas).color
    let max = 0
    for (let x = 0; x < 200; x++) {
      let height = 0
      for (const sample of data.subarray((x * data.length) / 200, ((x + 1) * data.length) / 200))
        height = Math.max(height, Math.abs(sample))
      max = Math.max(max, height)
      ctx.fillRect(x * 4, 48 - height * 96, 3, height * 192)
    }
    canvas.hidden = false
    peak.textContent = "Signal peak " + max.toFixed(3) + " · " + data.length + " frames at 44.1 kHz"
  } catch {
    if (ticket !== revision) return
    canvas.hidden = true
    peak.textContent = "Offline signal inspection unavailable."
  }
}

function reset() {
  revision++
  pipiu.stopAll()
  last = undefined
  canvas.hidden = true
  peak.textContent = "Play to inspect the signal before listening gain."
  const sound = diagnostics[menu.selectedIndex]!
  document.querySelector("#about")!.textContent =
    sound.description + " · " + sound.defaults.duration + " ms"

  update()
}
for (const sound of diagnostics) menu.add(new Option(sound.name, sound.id))
menu.onchange = reset
reset()

async function track(promise: Promise<PlayResult>) {
  const result = await promise
  if (result.status !== "started") {
    update(
      result.status === "blocked"
        ? "Audio blocked. Retry Play or check permissions."
        : result.status,
    )
    return
  }
  last = result.playback
  update()
  await last.finished
  update()
}
button("play").onclick = () => {
  const id = menu.value as SoundId
  const options = { volume: input("volume").valueAsNumber, pitch: input("pitch").valueAsNumber }
  void track(
    pipiu.play(id, options).then((result) => {
      if (result.status === "started") void inspect(id, options)
      return result
    }),
  )
}
replay.onclick = () => {
  if (last) void track(last.replay())
}
pause.onclick = async () => {
  if (!last) return
  if (last.state === "paused") {
    const resumed = last.resume()
    update()
    await resumed
    update()
  } else if (last.pause() === "unavailable") update("Playing. Pause unavailable in this browser.")
  else update()
}
button("stop").onclick = () => {
  pipiu.stopAll()
  update()
}
function configure() {
  pipiu.configure({
    volume: input("monitor").valueAsNumber,
    muted: input("mute").checked,
    overlap: input("overlap").checked,
    maxPolyphony: input("limit").valueAsNumber,
  })
  update()
}
for (const slider of document.querySelectorAll<HTMLInputElement>('input[type="range"]')) {
  const out = slider.nextElementSibling!
  out.textContent = slider.value
  slider.oninput = () => {
    out.textContent = slider.value
    if (slider.id === "limit" || slider.id === "monitor") configure()
  }
}
input("mute").onchange = input("overlap").onchange = configure
window.addEventListener("pagehide", () => pipiu.stopAll())
