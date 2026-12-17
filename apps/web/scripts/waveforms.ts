import { writeFileSync } from "node:fs"
import { format, resolveConfig } from "prettier"
import {
  catalog,
  spatialDefaults,
  type Curve,
  type Definition,
  type FilterValue,
  type NoiseColor,
  type SoundId,
  type SpatialProfile,
} from "@pipiu/core"
import * as soundModules from "@pipiu/core/sounds"

const SAMPLE_RATE = 44100
const definitions = new Map<string, Definition>()
for (const value of Object.values(soundModules)) {
  if (typeof value === "object" && value !== null && "definition" in value) {
    definitions.set(value.id, value.definition)
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function envelope(lengthSec: number, adsr: Definition["defaults"]): Curve {
  const edge = Math.min(0.002, lengthSec / 4)
  const attack = Math.max(0, adsr.attack / 1000 - edge)
  const decay = Math.max(0.0005, adsr.decay / 1000)
  const release = Math.max(0, adsr.release / 1000 - edge)
  const scale = Math.min(1, (lengthSec - 2 * edge) / (attack + decay + release))
  const peak = (edge + attack * scale) / lengthSec
  const hold = peak + (decay * scale) / lengthSec
  const tail = 1 - (edge + release * scale) / lengthSec
  const points: [number, number][] = [
    [0, 0],
    [peak, 1],
    [hold, adsr.sustain],
  ]
  if (tail - hold > 1e-9) points.push([tail, adsr.sustain])
  return [...points, [1, 0]]
}

function evalExpCurve(points: Curve, u: number): number {
  if (u <= points[0]![0]) return points[0]![1]
  for (let i = 1; i < points.length; i++) {
    const [t1, v1] = points[i]!
    if (u <= t1 || i === points.length - 1) {
      const [t0, v0] = points[i - 1]!
      const dt = t1 - t0
      if (dt <= 0) return v1
      const frac = clamp((u - t0) / dt, 0, 1)
      return Math.max(1, v0) * Math.pow(Math.max(1, v1) / Math.max(1, v0), frac)
    }
  }
  return points.at(-1)![1]
}

function evalLinCurve(points: readonly (readonly [number, number])[], u: number): number {
  if (u <= points[0]![0]) return points[0]![1]
  for (let i = 1; i < points.length; i++) {
    const [t1, v1] = points[i]!
    if (u <= t1 || i === points.length - 1) {
      const [t0, v0] = points[i - 1]!
      const dt = t1 - t0
      if (dt <= 0) return v1
      return v0 + (v1 - v0) * clamp((u - t0) / dt, 0, 1)
    }
  }
  return points.at(-1)![1]
}

function evalAmpCurve(points: Curve, u: number): number {
  if (u <= points[0]![0]) return points[0]![1]
  for (let i = 1; i < points.length; i++) {
    const [t1, v1] = points[i]!
    if (u <= t1 || i === points.length - 1) {
      const [t0, v0] = points[i - 1]!
      const dt = t1 - t0
      if (dt <= 0.002 || v1 === v0) {
        return dt <= 0 ? v1 : v0 + (v1 - v0) * clamp((u - t0) / dt, 0, 1)
      }
      const steps = dt > 0.15 ? 8 : v1 < v0 ? 6 : 3
      const local = clamp((u - t0) / dt, 0, 1)
      const stepIndex = Math.min(steps - 1, Math.floor(local * steps))
      const p0 = stepIndex / steps
      const p1 = (stepIndex + 1) / steps
      const s0 =
        v1 < v0
          ? v1 + (v0 - v1) * Math.pow(1 - p0, 2.2)
          : v0 + (v1 - v0) * (1 - Math.pow(1 - p0, 1.4))
      const s1 =
        v1 < v0
          ? v1 + (v0 - v1) * Math.pow(1 - p1, 2.2)
          : v0 + (v1 - v0) * (1 - Math.pow(1 - p1, 1.4))
      return s0 + (s1 - s0) * ((local - p0) * steps)
    }
  }
  return points.at(-1)![1]
}

function generateNoise(lengthSec: number, color: NoiseColor, seed: number): Float64Array {
  const frameCount = Math.max(1, Math.ceil(SAMPLE_RATE * lengthSec))
  const data = new Float64Array(frameCount)
  let s = seed >>> 0
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0
  let brown = 0
  let sum = 0
  for (let i = 0; i < frameCount; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    const white = s / 2147483648 - 1
    let sample = white
    if (color === "pink") {
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      sample = Math.tanh((b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.135)
      b6 = white * 0.115926
    } else if (color === "brown") {
      brown = (brown + 0.045 * white) / 1.045
      sample = Math.tanh(brown * 3.2)
    }
    data[i] = sample
    sum += sample
  }
  const mean = sum / frameCount
  for (let i = 0; i < frameCount; i++) data[i] = data[i]! - mean
  const fadeFrames = Math.min(Math.floor(SAMPLE_RATE * 0.001), Math.floor(frameCount / 4))
  for (let i = 0; i < fadeFrames; i++) {
    const gain = i / fadeFrames
    data[i] = data[i]! * gain
    data[frameCount - 1 - i] = data[frameCount - 1 - i]! * gain
  }
  return data
}

type FilterKind = "lowpass" | "highpass" | "bandpass" | "lowshelf" | "highshelf"

function createBiquad(kind: FilterKind, qOrGain: number) {
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0
  let b0 = 1,
    b1 = 0,
    b2 = 0,
    a1 = 0,
    a2 = 0
  let lastHz = -1
  let lastParam = Number.NaN

  function update(hz: number, param = qOrGain) {
    const safeHz = clamp(hz, 1, SAMPLE_RATE * 0.49)
    if (safeHz === lastHz && param === lastParam) return
    lastHz = safeHz
    lastParam = param
    const w0 = (2 * Math.PI * safeHz) / SAMPLE_RATE
    const cosW = Math.cos(w0)
    const sinW = Math.sin(w0)
    let a0: number

    if (kind === "lowpass") {
      const alpha = sinW / (2 * Math.SQRT1_2)
      b0 = (1 - cosW) / 2
      b1 = 1 - cosW
      b2 = (1 - cosW) / 2
      a0 = 1 + alpha
      a1 = -2 * cosW
      a2 = 1 - alpha
    } else if (kind === "highpass") {
      const alpha = sinW / (2 * Math.SQRT1_2)
      b0 = (1 + cosW) / 2
      b1 = -(1 + cosW)
      b2 = (1 + cosW) / 2
      a0 = 1 + alpha
      a1 = -2 * cosW
      a2 = 1 - alpha
    } else if (kind === "bandpass") {
      const alpha = sinW / (2 * Math.max(0.1, param))
      b0 = alpha
      b1 = 0
      b2 = -alpha
      a0 = 1 + alpha
      a1 = -2 * cosW
      a2 = 1 - alpha
    } else if (kind === "lowshelf") {
      const a = Math.pow(10, param / 40)
      const alpha = (sinW / 2) * Math.sqrt(2)
      const beta = 2 * Math.sqrt(a) * alpha
      b0 = a * (a + 1 - (a - 1) * cosW + beta)
      b1 = 2 * a * (a - 1 - (a + 1) * cosW)
      b2 = a * (a + 1 - (a - 1) * cosW - beta)
      a0 = a + 1 + (a - 1) * cosW + beta
      a1 = -2 * (a - 1 + (a + 1) * cosW)
      a2 = a + 1 + (a - 1) * cosW - beta
    } else {
      const a = Math.pow(10, param / 40)
      const alpha = (sinW / 2) * Math.sqrt(2)
      const beta = 2 * Math.sqrt(a) * alpha
      b0 = a * (a + 1 + (a - 1) * cosW + beta)
      b1 = -2 * a * (a - 1 + (a + 1) * cosW)
      b2 = a * (a + 1 + (a - 1) * cosW - beta)
      a0 = a + 1 - (a - 1) * cosW + beta
      a1 = 2 * (a - 1 - (a + 1) * cosW)
      a2 = a + 1 - (a - 1) * cosW - beta
    }

    b0 /= a0
    b1 /= a0
    b2 /= a0
    a1 /= a0
    a2 /= a0
  }

  return (sample: number, hz: number, param = qOrGain) => {
    update(hz, param)
    const out = b0 * sample + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
    x2 = x1
    x1 = sample
    y2 = y1
    y1 = out
    return out
  }
}

function evalFilter(value: FilterValue, u: number): number {
  return typeof value === "number" ? value : evalExpCurve(value, u)
}

function computeSpatialPoint(
  profile: SpatialProfile,
  point: { dx: number; dy: number; dz: number },
) {
  const i = spatialDefaults.intensity
  const ex = clamp(
    (spatialDefaults.x + point.dx * (1 - 0.35 * Math.abs(spatialDefaults.x))) * i,
    -1,
    1,
  )
  const ey = clamp(
    (spatialDefaults.y + point.dy * (1 - 0.35 * Math.abs(spatialDefaults.y))) * i,
    -1,
    1,
  )
  const baseD = clamp(spatialDefaults.distance + profile.depthBias * i, 0, 1)
  const ed = clamp(baseD + point.dz * i, 0, 1)
  const r = 0.85 + ed * 3.4 * (0.35 + 0.65 * i)
  const az = ex * (Math.PI * 0.38)
  const pan = Math.sin(az)
  const distanceGain = 0.85 / (0.85 + 0.65 * (r - 0.85))
  const airAmount = clamp(ed * (0.45 + 0.55 * i), 0, 1)
  return { pan, ex, ey, ed, distanceGain, airAmount }
}

function renderOffline(definition: Definition) {
  const durationSec = definition.defaults.duration / 1000
  const frames = Math.round(durationSec * SAMPLE_RATE)
  const mono = new Float64Array(frames)

  for (let layerIndex = 0; layerIndex < definition.layers.length; layerIndex++) {
    const layer = definition.layers[layerIndex]!
    const startSec = layer.start * durationSec
    const lengthSec = layer.length * durationSec
    const ampCurve = layer.amplitude ?? envelope(lengthSec, definition.defaults)
    const scale = layer.level * definition.defaults.volume
    const seed =
      layer.source === "noise"
        ? (layer.seed ?? (layerIndex === 0 ? 12345 : 12345 + layerIndex * 7919))
        : 12345
    const noiseData =
      layer.source === "noise"
        ? generateNoise(lengthSec, layer.noiseColor ?? "white", seed)
        : undefined

    const filters = (["highpass", "bandpass", "lowpass"] as const)
      .filter((type) => layer[type] !== undefined)
      .map((type) => ({
        value: layer[type]!,
        process: createBiquad(type, type === "bandpass" ? (layer.q ?? 1.5) : 0),
      }))

    let phase = 0
    for (let i = 0; i < frames; i++) {
      const tSec = i / SAMPLE_RATE
      if (tSec < startSec || tSec >= startSec + lengthSec) continue
      const u = clamp((tSec - startSec) / lengthSec, 0, 1)
      let sample: number
      if (layer.source === "noise") {
        const idx = Math.min(noiseData!.length - 1, Math.floor((tSec - startSec) * SAMPLE_RATE))
        sample = noiseData![idx]!
      } else {
        const freq = evalExpCurve(layer.frequency, u)
        if (layer.source === "sine") {
          sample = Math.sin(2 * Math.PI * phase)
        } else if (layer.source === "triangle") {
          sample = phase < 0.25 ? 4 * phase : phase < 0.75 ? 2 - 4 * phase : 4 * phase - 4
        } else {
          sample = phase < 0.5 ? 1 : -1
        }
        phase = (phase + freq / SAMPLE_RATE) % 1
      }
      for (const filter of filters) {
        sample = filter.process(sample, evalFilter(filter.value, u))
      }
      mono[i] = mono[i]! + sample * evalAmpCurve(ampCurve, u) * scale
    }
  }

  const profile: SpatialProfile = definition.spatial ?? {
    label: "Centered",
    trajectory: [
      { t: 0, dx: 0, dy: 0, dz: 0 },
      { t: 1, dx: 0, dy: 0, dz: 0 },
    ],
    depthBias: 0,
    room: 0.5,
  }
  const basePts = [...profile.trajectory].sort((a, b) => a.t - b.t)
  if (basePts[0]!.t > 0) basePts.unshift({ ...basePts[0]!, t: 0 })
  if (basePts.at(-1)!.t < 1) basePts.push({ ...basePts.at(-1)!, t: 1 })
  const pts = basePts.map((pt) => ({ t: pt.t, ...computeSpatialPoint(profile, pt) }))

  const maxCut = Math.min(16500, SAMPLE_RATE * 0.45)
  const minCut = Math.min(1800, maxCut)
  const airCutCurve = pts.map(
    (pt) => [pt.t, maxCut * Math.pow(minCut / maxCut, Math.pow(pt.airAmount, 1.15))] as const,
  )
  const eyCurve = pts.map((pt) => [pt.t, pt.ey] as const)
  const panCurve = pts.map((pt) => [pt.t, pt.pan] as const)
  const edCurve = pts.map((pt) => [pt.t, pt.ed] as const)
  const distGainCurve = pts.map((pt) => [pt.t, pt.distanceGain] as const)

  const airFilter = createBiquad("lowpass", 0)
  const elevationLow = createBiquad("lowshelf", 0)
  const elevationHigh = createBiquad("highshelf", 0)
  const refHp = createBiquad("highpass", 0)
  const refLp = createBiquad("lowpass", 0)

  const wet = new Float64Array(frames)
  for (let i = 0; i < frames; i++) {
    const tNorm = frames > 1 ? i / (frames - 1) : 0
    const airCut = evalExpCurve(airCutCurve, tNorm)
    const ey = evalLinCurve(eyCurve, tNorm)
    const highDb = ey >= 0 ? ey * 2.8 : ey * 3.0
    const lowDb = ey >= 0 ? -ey * 1.8 : -ey * 2.0
    let s = airFilter(mono[i]!, airCut)
    s = elevationLow(s, 320, lowDb)
    s = elevationHigh(s, 1400, highDb)
    wet[i] = s
  }

  const left = new Float64Array(frames)
  const right = new Float64Array(frames)
  const first = pts[0]!
  const room = clamp(profile.room ?? 0.65, 0, 1)
  const maxSafeDelay = Math.min(0.016, Math.max(0.004, durationSec * 0.22))
  const delayLFrames = Math.round(
    clamp(0.0054 + 0.0022 * (1 - first.ex), 0.003, maxSafeDelay) * SAMPLE_RATE,
  )
  const delayRFrames = Math.round(
    clamp(0.0089 + 0.0024 * (1 + first.ex), 0.004, maxSafeDelay) * SAMPLE_RATE,
  )
  const baseRef = clamp((0.028 + first.ed * 0.16) * spatialDefaults.intensity * room, 0, 0.2)
  const levelL = baseRef * (0.72 + first.ex * 0.22)
  const levelR = baseRef * (0.72 - first.ex * 0.22)
  const fadeInSec = Math.min(0.002, durationSec * 0.1)
  const endAtSec = Math.max(fadeInSec + 0.001, durationSec - 0.001)
  const fadeOutStartSec = Math.max(fadeInSec, endAtSec - Math.min(0.014, durationSec * 0.2))

  const refBand = new Float64Array(frames)
  if (room > 0.01) {
    for (let i = 0; i < frames; i++) refBand[i] = refLp(refHp(wet[i]!, 320), 2800)
  }

  for (let i = 0; i < frames; i++) {
    const tSec = i / SAMPLE_RATE
    const tNorm = frames > 1 ? i / (frames - 1) : 0
    const pan = evalLinCurve(panCurve, tNorm)
    const ed = evalLinCurve(edCurve, tNorm)
    const distGain = evalLinCurve(distGainCurve, tNorm)
    const angle = ((pan + 1) * Math.PI) / 4
    const level = (1.45 + 0.28 * Math.min(1, ed * 1.4)) * distGain
    let l = wet[i]! * Math.cos(angle) * level
    let r = wet[i]! * Math.sin(angle) * level

    if (room > 0.01) {
      let env = 1
      if (tSec < fadeInSec) env = tSec / fadeInSec
      else if (tSec >= endAtSec) env = 0
      else if (tSec > fadeOutStartSec)
        env = 1 - (tSec - fadeOutStartSec) / (endAtSec - fadeOutStartSec)
      if (i >= delayLFrames) l += refBand[i - delayLFrames]! * levelL * env
      if (i >= delayRFrames) r += refBand[i - delayRFrames]! * levelR * env
    }

    left[i] = l
    right[i] = r
  }

  return { left, right, frames }
}

const data: Partial<Record<SoundId, { bars: number[]; peak: number }>> = {}
const summary: string[] = []

for (const { id } of catalog) {
  const definition = definitions.get(id)
  if (!definition) throw new Error("Missing definition for " + id)
  const { left, right, frames } = renderOffline(definition)

  const bins = Array<number>(80).fill(0)
  let peak = 0
  let sum = 0
  let energy = 0
  let edge = 0
  let invalid = 0
  let clipped = 0

  for (let i = 0; i < frames; i++) {
    const l = left[i]!
    const r = right[i]!
    if (!Number.isFinite(l) || !Number.isFinite(r)) invalid++
    if (Math.abs(l) >= 1 || Math.abs(r) >= 1) clipped++
    const absMax = Math.max(Math.abs(l), Math.abs(r))
    const monoSum = (l + r) * 0.5
    sum += monoSum
    energy += (l * l + r * r) * 0.5
    peak = Math.max(peak, absMax)
    if (i === 0 || i === frames - 1) edge = Math.max(edge, absMax)
    const bin = Math.floor((i * bins.length) / frames)
    bins[bin] = Math.max(bins[bin]!, absMax)
  }

  if (!Number.isFinite(peak) || peak <= 0 || clipped > 0 || invalid > 0) {
    throw new Error(
      `Invalid signal for ${id}: peak=${peak}, clipped=${clipped}, invalid=${invalid}`,
    )
  }

  data[id] = {
    bars: bins.flatMap((bar, index) =>
      index % 2 === 0 ? [Math.round((Math.max(bar, bins[index + 1]!) / peak) * 100)] : [],
    ),
    peak: Number(peak.toFixed(6)),
  }

  const rms = Math.sqrt(energy / frames)
  const dc = sum / frames
  summary.push(
    `${id.padEnd(13)} ${String(definition.defaults.duration).padStart(4)}ms  peak=${peak.toFixed(4)}  rms=${rms.toFixed(4)}  dc=${dc.toFixed(6)}  edge=${edge.toFixed(6)}`,
  )
}

const output = new URL("../lib/waveforms.json", import.meta.url)
const config = await resolveConfig(output.pathname)
writeFileSync(output, await format(JSON.stringify(data), { ...config, parser: "json" }))
console.log(summary.join("\n"))
