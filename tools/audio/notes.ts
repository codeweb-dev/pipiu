import { catalog, type Preset, type SoundOptions } from "../../packages/core/src"

const verdict = document.querySelector<HTMLSelectElement>("#verdict")!
const notes = document.querySelector<HTMLTextAreaElement>("#notes")!
const saved = document.querySelector("#saved")!
const flags = [
  "Too loud",
  "Too sharp",
  "Too quiet",
  "Not cute enough",
  "Too long",
  "Too similar to another sound",
].map((text) => {
  const label = document.createElement("label")
  label.className = "check"
  const box = document.createElement("input")
  box.type = "checkbox"
  box.value = text
  label.append(box, text)
  document.querySelector("#flags")!.append(label)
  return box
})

interface Review {
  verdict: string
  issues: string[]
  notes: string
  options: SoundOptions
}
const reviews = new Map<string, Review>()
const key = (id: string) => "pipiu.review.v1." + id
let local = true
for (const { id } of catalog) {
  try {
    const raw = localStorage.getItem(key(id))
    if (!raw) continue
    const item: Review = JSON.parse(raw)
    if (
      !Array.from(verdict.options).some((o) => o.value === item.verdict) ||
      !Array.isArray(item.issues) ||
      typeof item.notes !== "string"
    )
      throw Error()
    reviews.set(id, item)
  } catch {
    local = false
  }
}
function update() {
  saved.textContent = local
    ? "Reviews save in this browser. Copy JSON to share."
    : "Some local reviews couldn’t load or save. Copy JSON before leaving."
  document.querySelector("#count")!.textContent =
    catalog.filter((s) => marked(s)).length + " of " + catalog.length + " reviewed"
}
export function marked(sound: Preset) {
  return (reviews.get(sound.id)?.verdict ?? "Unreviewed") !== "Unreviewed"
}

export function showReview(sound: Preset, options: () => SoundOptions, refresh: () => void) {
  document.querySelector("#reviewTitle")!.textContent = "Review " + sound.name
  const item = reviews.get(sound.id)
  verdict.value = item?.verdict ?? "Unreviewed"
  notes.value = item?.notes ?? ""
  for (const box of flags) box.checked = item?.issues.includes(box.value) ?? false
  update()
  document.querySelector<HTMLElement>("#review")!.oninput = (e) => {
    if (e.target === verdict && verdict.value === "Approved")
      for (const box of flags) box.checked = false
    const issues = flags.filter((box) => box.checked).map((box) => box.value)
    if (issues.length) verdict.value = "Needs refinement"
    const review = { verdict: verdict.value, issues, notes: notes.value, options: options() }
    reviews.set(sound.id, review)
    try {
      localStorage.setItem(key(sound.id), JSON.stringify(review))
    } catch {
      local = false
    }
    update()
    refresh()
  }
}

document.querySelector<HTMLButtonElement>("#export")!.onclick = async () => {
  const json = JSON.stringify(
    catalog.map(({ id }) => ({ id, ...(reviews.get(id) ?? { verdict: "Unreviewed" }) })),
    null,
    2,
  )
  const status = document.querySelector("#exportStatus")!
  const manual = document.querySelector<HTMLTextAreaElement>("#manual")!
  try {
    await navigator.clipboard.writeText(json)
    manual.hidden = true
    status.textContent = "Review JSON copied."
  } catch {
    manual.hidden = false
    manual.value = json
    manual.select()
    status.textContent = "Copy unavailable. Select and copy the JSON below."
  }
}
