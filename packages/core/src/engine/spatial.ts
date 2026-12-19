export interface SpatialOptions {
  enabled?: boolean
  /** Spatial rendering mode: "hrtf" (default), "stereo", or "off". */
  mode?: SpatialMode
  /** Horizontal position: -1 (left) to 1 (right). Default 0. */
  x?: number
  /** Vertical position: -1 (down) to 1 (up). Default 0. */
  y?: number
  /** Perceived distance: 0 (close) to 1 (far). Default 0.35. */
  distance?: number
  /** Spatial intensity: 0 (centered/dry) to 1 (full 3D). Default 0.75. */
  intensity?: number
}

export interface ResolvedSpatial {
  mode: "hrtf" | "stereo"
  x: number
  y: number
  distance: number
  intensity: number
}

export interface SpatialTrajectoryPoint {
  t: number
  dx: number
  dy: number
  dz: number
}

export interface SpatialProfile {
  label: string
  trajectory: readonly SpatialTrajectoryPoint[]
  depthBias: number
  room?: number
}

export type SpatialMode = "hrtf" | "stereo" | "off"

export interface ScreenPoint {
  clientX: number
  clientY: number
  viewportWidth?: number
  viewportHeight?: number
}

export const spatialBounds = Object.freeze({
  x: Object.freeze([-1, 1] as const),
  y: Object.freeze([-1, 1] as const),
  distance: Object.freeze([0, 1] as const),
  intensity: Object.freeze([0, 1] as const),
})

export const spatialDefaults: Readonly<Required<SpatialOptions>> = Object.freeze({
  enabled: true,
  mode: "hrtf",
  x: 0,
  y: 0,
  distance: 0.35,
  intensity: 0.75,
})

export const neutralSpatialProfile: SpatialProfile = Object.freeze({
  label: "Centered",
  trajectory: Object.freeze([
    Object.freeze({ t: 0, dx: 0, dy: 0, dz: 0 }),
    Object.freeze({ t: 1, dx: 0, dy: 0, dz: 0 }),
  ]),
  depthBias: 0,
  room: 0.5,
})

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function round2(value: number) {
  return Math.round(value * 100) / 100
}

export function resolveSpatial(
  option: boolean | SpatialOptions | undefined,
  globalEnabled: boolean,
  globalMode: SpatialMode = "hrtf",
): ResolvedSpatial | undefined {
  if (option === false) return undefined
  if (option === true) {
    return {
      mode: globalMode === "off" ? "hrtf" : globalMode,
      x: spatialDefaults.x,
      y: spatialDefaults.y,
      distance: spatialDefaults.distance,
      intensity: spatialDefaults.intensity,
    }
  }
  if (option && typeof option === "object") {
    if (option.enabled === false || option.mode === "off") return undefined
    return {
      mode: option.mode ?? (globalMode === "off" ? "hrtf" : globalMode),
      x: option.x ?? spatialDefaults.x,
      y: option.y ?? spatialDefaults.y,
      distance: option.distance ?? spatialDefaults.distance,
      intensity: option.intensity ?? spatialDefaults.intensity,
    }
  }
  if (!globalEnabled || globalMode === "off") return undefined
  return {
    mode: globalMode,
    x: spatialDefaults.x,
    y: spatialDefaults.y,
    distance: spatialDefaults.distance,
    intensity: spatialDefaults.intensity,
  }
}

export function spatialFromScreen(
  point: ScreenPoint,
  options?: Pick<SpatialOptions, "distance" | "intensity">,
): SpatialOptions {
  const rawWidth = point.viewportWidth ?? globalThis.window?.innerWidth ?? 1
  const rawHeight = point.viewportHeight ?? globalThis.window?.innerHeight ?? 1
  const width = Number.isFinite(rawWidth) && rawWidth > 0 ? rawWidth : 1
  const height = Number.isFinite(rawHeight) && rawHeight > 0 ? rawHeight : 1
  const clientX = Number.isFinite(point.clientX) ? point.clientX : width / 2
  const clientY = Number.isFinite(point.clientY) ? point.clientY : height / 2
  const nx = clamp((clientX / width) * 2 - 1, -1, 1)
  const ny = clamp(1 - (clientY / height) * 2, -1, 1)
  const distance =
    options?.distance ?? clamp(0.24 + 0.16 * Math.min(1, Math.hypot(nx, ny) * 0.75), 0, 1)
  return {
    x: round2(nx),
    y: round2(ny),
    distance: round2(distance),
    ...(options?.intensity !== undefined ? { intensity: options.intensity } : {}),
  }
}

function setParam(param: AudioParam | undefined, value: number, time: number) {
  if (!param) return
  if (typeof param.setValueAtTime === "function") param.setValueAtTime(value, time)
  else param.value = value
}

const configuredListeners = new WeakSet<BaseAudioContext>()

export function configureListener(ctx: BaseAudioContext) {
  if (configuredListeners.has(ctx)) return
  const listener = ctx.listener
  if (!listener) return
  try {
    if ("positionX" in listener && listener.positionX) {
      const now = ctx.currentTime
      setParam(listener.positionX, 0, now)
      setParam(listener.positionY, 0, now)
      setParam(listener.positionZ, 0, now)
      setParam(listener.forwardX, 0, now)
      setParam(listener.forwardY, 0, now)
      setParam(listener.forwardZ, -1, now)
      setParam(listener.upX, 0, now)
      setParam(listener.upY, 1, now)
      setParam(listener.upZ, 0, now)
      return
    }
    const legacy = listener as AudioListener & {
      setPosition?: (x: number, y: number, z: number) => void
      setOrientation?: (
        fx: number,
        fy: number,
        fz: number,
        ux: number,
        uy: number,
        uz: number,
      ) => void
    }
    legacy.setPosition?.(0, 0, 0)
    legacy.setOrientation?.(0, 0, -1, 0, 1, 0)
  } catch {
    /* Listener defaults are already centered at the origin when readonly or restricted. */
  } finally {
    configuredListeners.add(ctx)
  }
}

function computePoint(
  spatial: ResolvedSpatial,
  profile: SpatialProfile,
  point: SpatialTrajectoryPoint,
) {
  const i = spatial.intensity
  const ex = clamp((spatial.x + point.dx * (1 - 0.35 * Math.abs(spatial.x))) * i, -1, 1)
  const ey = clamp((spatial.y + point.dy * (1 - 0.35 * Math.abs(spatial.y))) * i, -1, 1)
  const baseD = clamp(spatial.distance + profile.depthBias * i, 0, 1)
  const ed = clamp(baseD + point.dz * i, 0, 1)
  const r = 0.85 + ed * 3.4 * (0.35 + 0.65 * i)
  const az = ex * (Math.PI * 0.38)
  const el = ey * (Math.PI * 0.32)
  const px = r * Math.cos(el) * Math.sin(az)
  const py = r * Math.sin(el)
  const pz = -r * Math.cos(el) * Math.cos(az)
  const pan = Math.sin(az)
  const distanceGain = 0.85 / (0.85 + 0.65 * (r - 0.85))
  const airAmount = clamp(ed * (0.45 + 0.55 * i), 0, 1)
  return { px, py, pz, pan, ex, ey, ed, distanceGain, airAmount }
}

function normalizeTrajectory(trajectory: readonly SpatialTrajectoryPoint[]) {
  const base = trajectory.length ? [...trajectory] : [...neutralSpatialProfile.trajectory]
  base.sort((a, b) => a.t - b.t)
  if (base[0]!.t > 0) base.unshift({ ...base[0]!, t: 0 })
  if (base.at(-1)!.t < 1) base.push({ ...base.at(-1)!, t: 1 })
  return base
}

function automateValue(param: AudioParam, value: number, time: number, initial: boolean) {
  if (initial) param.setValueAtTime(value, time)
  else param.linearRampToValueAtTime(value, time)
}

function automateExponential(param: AudioParam, value: number, time: number, initial: boolean) {
  const safe = Math.max(1, value)
  if (initial) param.setValueAtTime(safe, time)
  else if (typeof param.exponentialRampToValueAtTime === "function")
    param.exponentialRampToValueAtTime(safe, time)
  else param.linearRampToValueAtTime(safe, time)
}

function attachEarlyReflections(
  ctx: BaseAudioContext,
  source: AudioNode,
  destination: AudioNode,
  at: number,
  duration: number,
  first: ReturnType<typeof computePoint>,
  intensity: number,
  room: number,
  nodes: AudioNode[],
) {
  if (
    intensity <= 0.01 ||
    room <= 0.01 ||
    typeof ctx.createDelay !== "function" ||
    typeof ctx.createChannelMerger !== "function"
  )
    return

  try {
    const refHp = ctx.createBiquadFilter()
    refHp.type = "highpass"
    refHp.frequency.value = 320
    refHp.Q.value = 0

    const refLp = ctx.createBiquadFilter()
    refLp.type = "lowpass"
    refLp.frequency.value = 2800
    refLp.Q.value = 0

    const maxSafeDelay = Math.min(0.016, Math.max(0.004, duration * 0.22))
    const delayLTime = clamp(0.0054 + 0.0022 * (1 - first.ex), 0.003, maxSafeDelay)
    const delayRTime = clamp(0.0089 + 0.0024 * (1 + first.ex), 0.004, maxSafeDelay)

    const delayL = ctx.createDelay(0.04)
    const delayR = ctx.createDelay(0.04)
    delayL.delayTime.setValueAtTime(delayLTime, at)
    delayR.delayTime.setValueAtTime(delayRTime, at)

    const tapL = ctx.createGain()
    const tapR = ctx.createGain()
    const baseRef = clamp((0.028 + first.ed * 0.16) * intensity * room, 0, 0.2)
    const levelL = baseRef * (0.72 + first.ex * 0.22)
    const levelR = baseRef * (0.72 - first.ex * 0.22)

    const fadeIn = Math.min(0.002, duration * 0.1)
    const endAt = Math.max(at + fadeIn + 0.001, at + duration - 0.001)
    const fadeOutStart = Math.max(at + fadeIn, endAt - Math.min(0.014, duration * 0.2))

    for (const [tap, level] of [
      [tapL, levelL],
      [tapR, levelR],
    ] as const) {
      tap.gain.setValueAtTime(0, at)
      tap.gain.linearRampToValueAtTime(level, at + fadeIn)
      if (fadeOutStart > at + fadeIn) tap.gain.setValueAtTime(level, fadeOutStart)
      tap.gain.linearRampToValueAtTime(0, endAt)
    }

    const merger = ctx.createChannelMerger(2)
    source.connect(refHp)
    refHp.connect(refLp)
    refLp.connect(delayL)
    refLp.connect(delayR)
    delayL.connect(tapL)
    delayR.connect(tapR)
    tapL.connect(merger, 0, 0)
    tapR.connect(merger, 0, 1)
    merger.connect(destination)

    nodes.push(refHp, refLp, delayL, delayR, tapL, tapR, merger)
  } catch {
    /* Omit early reflections if delay or channel merger nodes are unavailable. */
  }
}

export function createSpatialStage(
  ctx: BaseAudioContext,
  destination: AudioNode,
  at: number,
  duration: number,
  spatial: ResolvedSpatial,
  profile: SpatialProfile,
): { input: AudioNode; nodes: AudioNode[]; mode: SpatialMode } {
  const points = normalizeTrajectory(profile.trajectory).map((point) => ({
    t: point.t,
    ...computePoint(spatial, profile, point),
  }))

  const maxCut = Math.min(16500, ctx.sampleRate * 0.45)
  const minCut = Math.min(1800, maxCut)
  const airFilter = ctx.createBiquadFilter()
  airFilter.type = "lowpass"
  airFilter.Q.value = 0
  for (let idx = 0; idx < points.length; idx++) {
    const pt = points[idx]!
    const cutoff = maxCut * Math.pow(minCut / maxCut, Math.pow(pt.airAmount, 1.15))
    automateExponential(airFilter.frequency, cutoff, at + pt.t * duration, idx === 0)
  }

  if (spatial.intensity <= 0) {
    const first = points[0]!
    const dryGain = ctx.createGain()
    dryGain.gain.setValueAtTime(1.25 * first.distanceGain, at)
    airFilter.connect(dryGain)
    dryGain.connect(destination)
    return { input: airFilter, nodes: [airFilter, dryGain], mode: "off" }
  }

  const elevationLow = ctx.createBiquadFilter()
  elevationLow.type = "lowshelf"
  elevationLow.frequency.value = 320

  const elevationHigh = ctx.createBiquadFilter()
  elevationHigh.type = "highshelf"
  elevationHigh.frequency.value = 1400

  for (let idx = 0; idx < points.length; idx++) {
    const pt = points[idx]!
    const time = at + pt.t * duration
    const highDb = pt.ey >= 0 ? pt.ey * 2.8 : pt.ey * 3.0
    const lowDb = pt.ey >= 0 ? -pt.ey * 1.8 : -pt.ey * 2.0
    automateValue(elevationHigh.gain, highDb, time, idx === 0)
    automateValue(elevationLow.gain, lowDb, time, idx === 0)
  }

  airFilter.connect(elevationLow)
  elevationLow.connect(elevationHigh)

  const stageNodes: AudioNode[] = [airFilter, elevationLow, elevationHigh]
  const first = points[0]!
  attachEarlyReflections(
    ctx,
    elevationHigh,
    destination,
    at,
    duration,
    first,
    spatial.intensity,
    clamp(profile.room ?? 0.65, 0, 1),
    stageNodes,
  )

  function disconnectAll(nodes: AudioNode[]) {
    for (const node of nodes) {
      try {
        node.disconnect()
      } catch {
        /* Node may not be connected when a branch fails mid-setup. */
      }
    }
  }

  if (spatial.mode === "hrtf") {
    const branchNodes: AudioNode[] = []
    try {
      if (typeof ctx.createPanner === "function") {
        const compensation = ctx.createGain()
        const panner = ctx.createPanner()
        branchNodes.push(compensation, panner)
        panner.panningModel = "HRTF"
        panner.distanceModel = "inverse"
        panner.refDistance = 0.85
        panner.maxDistance = 12
        panner.rolloffFactor = 0.65
        panner.coneInnerAngle = 360
        panner.coneOuterAngle = 360
        panner.coneOuterGain = 0
        try {
          panner.channelCount = 1
          panner.channelCountMode = "explicit"
        } catch {
          /* Some browser implementations lock panner channel count. */
        }
        configureListener(ctx)

        for (let idx = 0; idx < points.length; idx++) {
          const pt = points[idx]!
          const time = at + pt.t * duration
          const comp = 1.65 + 0.38 * Math.min(1, pt.ed * 1.4)
          automateValue(compensation.gain, comp, time, idx === 0)
        }

        if ("positionX" in panner && panner.positionX) {
          for (let idx = 0; idx < points.length; idx++) {
            const pt = points[idx]!
            const time = at + pt.t * duration
            automateValue(panner.positionX, pt.px, time, idx === 0)
            automateValue(panner.positionY, pt.py, time, idx === 0)
            automateValue(panner.positionZ, pt.pz, time, idx === 0)
          }
        } else {
          panner.setPosition(first.px, first.py, first.pz)
        }

        elevationHigh.connect(compensation)
        compensation.connect(panner)
        panner.connect(destination)
        stageNodes.push(...branchNodes)
        return { input: airFilter, nodes: stageNodes, mode: "hrtf" }
      }
    } catch {
      disconnectAll(branchNodes)
      /* Fall back to StereoPannerNode when HRTF PannerNode is unsupported or fails. */
    }
  }

  {
    const branchNodes: AudioNode[] = []
    try {
      if (typeof ctx.createStereoPanner === "function") {
        const compensation = ctx.createGain()
        const stereo = ctx.createStereoPanner()
        branchNodes.push(compensation, stereo)
        for (let idx = 0; idx < points.length; idx++) {
          const pt = points[idx]!
          const time = at + pt.t * duration
          const comp = (1.45 + 0.28 * Math.min(1, pt.ed * 1.4)) * pt.distanceGain
          automateValue(stereo.pan, pt.pan, time, idx === 0)
          automateValue(compensation.gain, comp, time, idx === 0)
        }

        elevationHigh.connect(compensation)
        compensation.connect(stereo)
        stereo.connect(destination)
        stageNodes.push(...branchNodes)
        return { input: airFilter, nodes: stageNodes, mode: "stereo" }
      }
    } catch {
      disconnectAll(branchNodes)
      /* Fall back to equal-power stereo matrix if StereoPannerNode is unavailable. */
    }
  }

  {
    const branchNodes: AudioNode[] = []
    try {
      if (typeof ctx.createChannelMerger === "function") {
        const leftGain = ctx.createGain()
        const rightGain = ctx.createGain()
        const merger = ctx.createChannelMerger(2)
        branchNodes.push(leftGain, rightGain, merger)
        for (let idx = 0; idx < points.length; idx++) {
          const pt = points[idx]!
          const time = at + pt.t * duration
          const angle = ((pt.pan + 1) * Math.PI) / 4
          const level = (1.45 + 0.28 * Math.min(1, pt.ed * 1.4)) * pt.distanceGain
          automateValue(leftGain.gain, Math.cos(angle) * level, time, idx === 0)
          automateValue(rightGain.gain, Math.sin(angle) * level, time, idx === 0)
        }
        elevationHigh.connect(leftGain)
        elevationHigh.connect(rightGain)
        leftGain.connect(merger, 0, 0)
        rightGain.connect(merger, 0, 1)
        merger.connect(destination)
        stageNodes.push(...branchNodes)
        return { input: airFilter, nodes: stageNodes, mode: "stereo" }
      }
    } catch {
      disconnectAll(branchNodes)
      /* Fall back to mono distance gain if channel merger is unavailable. */
    }
  }

  const compensation = ctx.createGain()
  for (let idx = 0; idx < points.length; idx++) {
    const pt = points[idx]!
    automateValue(compensation.gain, 1.25 * pt.distanceGain, at + pt.t * duration, idx === 0)
  }
  elevationHigh.connect(compensation)
  compensation.connect(destination)
  stageNodes.push(compensation)
  return { input: airFilter, nodes: stageNodes, mode: "stereo" }
}
