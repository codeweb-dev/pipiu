import {
  catalog,
  exportWav,
  pipiu,
  type Preset,
  type SoundId,
  type SoundOptions,
} from "../../packages/core/src"
import { measure } from "./signal"
import { marked, showReview } from "./notes"

// Local Playwright checks use the same instance as the controls.
export { catalog, exportWav, pipiu, measure }
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const menu = (id: string) => byId<HTMLSelectElement>(id)
const category = menu("category"),
  query = byId<HTMLInputElement>("query"),
  shape = menu("shape")
const monitor = byId<HTMLInputElement>("monitor"),
  status = byId("status")
const edits = new Map<SoundId, SoundOptions>()
let current = catalog.find((s) => s.id === "bubble")!
let matches: Preset[] = []
let revision = 0,
  run = 0
const options = () => edits.get(current.id) ?? {}

function theme(dark: boolean) {
  document.documentElement.classList.add("switching")
  document.documentElement.dataset.theme = dark ? "dark" : "light"
  byId("theme").setAttribute("aria-pressed", String(dark))
  document.querySelector<HTMLImageElement>(".brand")!.src =
    "dist/brand/" + (dark ? "inverted" : "wordmark") + ".svg"
  document.querySelector<HTMLImageElement>(".bird")!.src =
    "dist/brand/happy" + (dark ? "-dark" : "") + ".svg"
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.documentElement.classList.remove("switching")),
  )
}
theme(matchMedia("(prefers-color-scheme: dark)").matches)
byId("theme").onclick = () => theme(document.documentElement.dataset.theme !== "dark")

function stop() {
  run++
  pipiu.stopAll()
  status.textContent = "Stopped"
}
byId("stop").onclick = stop
// Pin the review to the cue on screen before another note can start.
byId("review").addEventListener("focusin", stop)
byId("review").addEventListener("pointerdown", stop)

window.addEventListener("pagehide", stop)
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop()
})
function listening(muted: boolean) {
  const volume = monitor.valueAsNumber
  pipiu.configure({ volume, muted })
  byId("mute").setAttribute("aria-pressed", String(muted))
  monitor.style.setProperty("--level", volume * 100 + "%")
  monitor.nextElementSibling!.textContent = Math.round(volume * 100) + "%"
  if (muted || !volume) {
    stop()
    status.textContent = muted ? "Preview muted" : "Preview volume is zero"
  } else if (!pipiu.activeCount) status.textContent = "Ready"
}
monitor.oninput = () => listening(pipiu.configuration.muted)
byId("mute").onclick = () => listening(!pipiu.configuration.muted)
listening(false)

async function inspect() {
  const ticket = ++revision
  const metrics = byId("metrics")
  metrics.textContent = "Rendering…"
  byId("graph").replaceChildren()
  try {
    const s = await measure(current.id, options())
    if (ticket !== revision) return
    for (const value of s.bars) {
      const bar = document.createElement("i")
      bar.style.height = (s.peak ? (100 * value) / s.peak : 0) + "%"
      byId("graph").append(bar)
    }
    metrics.textContent = [
      s.ms.toFixed(2) + " ms",
      s.frames + " frames at 44.1 kHz",
      "Peak " + s.peak.toFixed(4),
      "RMS " + s.rms.toFixed(4),
      "DC " + s.dc.toFixed(6),
      "Edge " + s.edge.toFixed(6),
      Math.round(s.hz) + " Hz equivalent",
      s.clipped + " clipped",
      s.invalid + " invalid",
    ].join(" · ")
  } catch {
    if (ticket === revision)
      metrics.textContent = "Offline rendering unavailable. Try Inspect signal again."
  }
}
byId("inspect").onclick = inspect

function settings() {
  revision++
  byId("graph").replaceChildren()
  byId("metrics").textContent = "Play or inspect for the waveform and signal levels."
  const values = { ...current.defaults, ...options() }
  byId("group").textContent = [current.category, values.duration + " ms", ...current.tags].join(
    " · ",
  )
  for (const input of document.querySelectorAll<HTMLInputElement>(".fields input")) {
    input.value = String(values[input.id as keyof typeof current.defaults])
    const level =
      (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))
    input.style.setProperty("--level", level * 100 + "%")
    input.previousElementSibling!.querySelector("output")!.textContent =
      input.value +
      (input.id === "pitch" ? "×" : ["volume", "sustain"].includes(input.id) ? "" : " ms")
  }
  shape.value = options().waveform ?? ""
  const args = Object.keys(options()).length ? ", " + JSON.stringify(options(), null, 2) : ""
  byId("code").textContent =
    'import { pipiu } from "pipiu"\n\nbutton.addEventListener("click", async () => {\n  const result = await pipiu.play("' +
    current.id +
    '"' +
    args.replaceAll("\n", "\n  ") +
    ')\n  if (result.status === "started") {\n    await result.playback.finished\n  }\n})'
  byId("copied").textContent = ""
}
byId("copy").onclick = async () => {
  const text = byId("code").textContent!
  try {
    await navigator.clipboard.writeText(text)
    if (text === byId("code").textContent) byId("copied").textContent = "Code copied."
  } catch {
    byId("copied").textContent = "Copy unavailable. Select the code above."
  }
}

function edit(patch: SoundOptions) {
  stop()
  edits.set(current.id, patch)
  settings()
  status.textContent = "Ready"
}
for (const key of [
  "volume",
  "pitch",
  "duration",
  "attack",
  "decay",
  "sustain",
  "release",
] as const) {
  const [min, max] = current.parameters[key]
  const label = document.createElement("div")
  const input = document.createElement("input")
  const title = document.createElement("label")
  title.htmlFor = key
  title.className = "between"
  title.append(
    key === "volume" ? "Sound volume" : key[0]!.toUpperCase() + key.slice(1),
    document.createElement("output"),
  )
  input.type = "range"
  input.id = key
  input.setAttribute("aria-label", title.textContent!)
  input.min = String(min)
  input.max = String(max)
  input.step = max <= 2 ? ".01" : "1"
  input.oninput = () => edit({ ...options(), [key]: input.valueAsNumber })
  input.onchange = inspect
  label.append(title, input)
  byId(["volume", "pitch", "duration"].includes(key) ? "basic" : "adsr").append(label)
}
for (const name of current.parameters.waveform) shape.add(new Option(name, name))
shape.onchange = () => {
  const next = { ...options() }
  if (shape.value === "sine" || shape.value === "triangle") next.waveform = shape.value
  else delete next.waveform
  edit(next)
  void inspect()
}
byId("reset").onclick = () => {
  edit({})
  void inspect()
}

function refresh() {
  for (const button of byId("sounds").querySelectorAll("button")) {
    const sound = catalog.find((s) => s.id === button.value)!
    button.setAttribute("aria-pressed", String(sound === current))
    button.querySelector("small")!.textContent = marked(sound)
      ? "Reviewed"
      : sound.defaults.duration + " ms"
  }
}
function select(sound: Preset) {
  current = sound
  byId("name").textContent = sound.name
  byId("description").textContent = sound.description
  refresh()
  settings()
  showReview(sound, options, refresh)
}
function filter() {
  const q = query.value.trim().toLowerCase()
  matches = catalog.filter(
    (s) =>
      (!category.value || s.category === category.value) &&
      [s.name, s.id, s.description, ...s.tags].some((v) => v.toLowerCase().includes(q)),
  )
  byId("matches").textContent = matches.length
    ? matches.length + " of " + catalog.length
    : "No matches. Clear filters."
  byId<HTMLButtonElement>("sequence").disabled = !matches.length
  const list = byId("sounds")
  list.replaceChildren()
  let last = ""
  for (const sound of matches) {
    if (last !== sound.category) {
      const group = document.createElement("h3")
      group.textContent = last = sound.category
      list.append(group)
    }
    const button = document.createElement("button")
    button.value = sound.id
    button.append(sound.name, document.createElement("small"))
    button.onclick = () => {
      stop()
      select(sound)
      status.textContent = "Ready"
      void inspect()
      if (matchMedia("(max-width:50rem)").matches) byId("editor").focus()
    }
    list.append(button)
  }
  refresh()
}
for (const name of new Set(catalog.map((s) => s.category))) category.add(new Option(name, name))
category.onchange = query.oninput = () => {
  stop()
  filter()
}
byId("clear").onclick = () => {
  category.value = query.value = ""
  filter()
}
for (const id of ["a", "b"])
  for (const sound of catalog) menu(id).add(new Option(sound.name, sound.id))
menu("a").value = current.id
menu("b").value = "pop"
filter()
select(current)

async function listen(queue: Preset[]) {
  stop()
  const ticket = run
  if (pipiu.configuration.muted || !pipiu.configuration.volume) {
    status.textContent = "Preview muted. Unmute and raise preview volume to listen."
    return
  }
  for (const [i, sound] of queue.entries()) {
    if (ticket !== run) return
    if (sound !== current) select(sound)
    const result = await pipiu.play(sound.id, options())
    if (ticket !== run) return
    if (result.status !== "started") {
      status.textContent =
        result.status === "blocked" ? "Audio blocked. Retry Play." : result.status
      return
    }
    void inspect()
    status.textContent =
      "Playing " + sound.name + (queue.length > 1 ? " · " + (i + 1) + " of " + queue.length : "")
    const outcome = await result.playback.finished
    if (ticket !== run) return
    status.textContent = sound.name + " · " + outcome
    if (outcome !== "ended") return
    if (i + 1 < queue.length) {
      status.textContent += " · Next up " + queue[i + 1]!.name
      await new Promise((resolve) => setTimeout(resolve, 600))
    }
  }
}
byId("play").onclick = byId("replay").onclick = () => listen([current])
byId("repeat").onclick = () => listen(Array(Number(menu("times").value)).fill(current))
byId("sequence").onclick = () => listen(matches)
byId("compare").onclick = () =>
  listen(["a", "b"].map((id) => catalog.find((s) => s.id === menu(id).value)!))
