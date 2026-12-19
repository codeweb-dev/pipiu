/* global console, process, setTimeout */
import assert from "node:assert/strict"
import { pathToFileURL } from "node:url"
import { resolve } from "node:path"

const packageRoot = resolve(import.meta.dirname, "..")
const coreUrl = pathToFileURL(resolve(packageRoot, "dist/index.js")).href
const bubbleUrl = pathToFileURL(resolve(packageRoot, "dist/sounds/bubble.js")).href

function makeParam(initial = 0) {
  const events = []
  return {
    value: initial,
    events,
    setValueAtTime(v, t) {
      events.push({ type: "set", v, t })
      this.value = v
    },
    linearRampToValueAtTime(v, t) {
      events.push({ type: "lin", v, t })
      this.value = v
    },
    exponentialRampToValueAtTime(v, t) {
      events.push({ type: "exp", v, t })
      this.value = v
    },
    cancelScheduledValues(t) {
      events.push({ type: "cancel", t })
    },
  }
}

function makeFakeEnv(options = {}) {
  const contexts = []
  const docListeners = new Map()
  const winListeners = new Map()
  let unhandledRejections = []

  const onUnhandled = (reason) => {
    unhandledRejections.push(reason)
  }
  process.on("unhandledRejection", onUnhandled)

  const doc = {
    visibilityState: "visible",
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set())
      docListeners.get(type).add(fn)
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn)
    },
    dispatch(type) {
      for (const fn of [...(docListeners.get(type) ?? [])]) fn({ type })
    },
    listenerCount() {
      let total = 0
      for (const set of docListeners.values()) total += set.size
      return total
    },
  }

  const win = {
    innerWidth: 1000,
    innerHeight: 800,
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, new Set())
      winListeners.get(type).add(fn)
    },
    removeEventListener(type, fn) {
      winListeners.get(type)?.delete(fn)
    },
    dispatch(type, extra = {}) {
      for (const fn of [...(winListeners.get(type) ?? [])]) fn({ type, ...extra })
    },
    listenerCount() {
      let total = 0
      for (const set of winListeners.values()) total += set.size
      return total
    },
  }

  const activation = options.activation ?? { isActive: true, hasBeenActive: true }

  class FakeAudioNode {
    constructor(kind, ctx) {
      this.kind = kind
      this.ctx = ctx
      this.connected = false
      this.disconnected = false
      this.connections = []
      ctx.nodes.push(this)
    }
    connect(target) {
      this.connected = true
      this.disconnected = false
      this.connections.push(target)
      return target
    }
    disconnect() {
      this.disconnected = true
      this.connections = []
    }
  }

  class FakeAudioContext {
    constructor(opts) {
      if (options.rejectOptionsObject && opts !== undefined) {
        throw new TypeError("Options object unsupported")
      }
      this.options = opts
      this.state = options.initialState ?? "suspended"
      this.sampleRate = options.sampleRate ?? 44100
      this.currentTime = 0
      this.onstatechange = null
      this.destination = { kind: "destination" }
      this.nodes = []
      this.sources = []
      this.resumeCalls = 0
      this.closeCalls = 0
      this.listener = {
        positionX: makeParam(0),
        positionY: makeParam(0),
        positionZ: makeParam(0),
        forwardX: makeParam(0),
        forwardY: makeParam(0),
        forwardZ: makeParam(-1),
        upX: makeParam(0),
        upY: makeParam(1),
        upZ: makeParam(0),
      }
      contexts.push(this)
    }
    setState(next) {
      this.state = next
      this.onstatechange?.()
    }
    resume() {
      this.resumeCalls++
      if (options.onResume) return options.onResume(this)
      this.setState("running")
      return Promise.resolve()
    }
    close() {
      this.closeCalls++
      this.setState("closed")
      return Promise.resolve()
    }
    createGain() {
      const node = new FakeAudioNode("gain", this)
      node.gain = makeParam(1)
      return node
    }
    createBiquadFilter() {
      const node = new FakeAudioNode("biquad", this)
      node.type = "lowpass"
      node.frequency = makeParam(350)
      node.Q = makeParam(0)
      node.gain = makeParam(0)
      return node
    }
    createDelay() {
      const node = new FakeAudioNode("delay", this)
      node.delayTime = makeParam(0)
      return node
    }
    createChannelMerger(ch) {
      const node = new FakeAudioNode("merger", this)
      node.numberOfInputs = ch
      return node
    }
    createBuffer(channels, length, sampleRate) {
      const data = Array.from({ length: channels }, () => new Float32Array(length))
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData: (i) => data[i],
      }
    }
    createBufferSource() {
      const node = new FakeAudioNode("bufferSource", this)
      node.buffer = null
      node.onended = null
      node.start = (when) => {
        node.startedAt = when
      }
      node.stop = (when) => {
        if (options.throwOnDoubleStop && node.stoppedAt !== undefined) {
          throw new Error("Already stopped")
        }
        node.stoppedAt = when
      }
      this.sources.push(node)
      return node
    }
    createOscillator() {
      const node = new FakeAudioNode("oscillator", this)
      node.type = "sine"
      node.frequency = makeParam(440)
      node.onended = null
      node.start = (when) => {
        node.startedAt = when
      }
      node.stop = (when) => {
        if (options.throwOnDoubleStop && node.stoppedAt !== undefined) {
          throw new Error("Already stopped")
        }
        node.stoppedAt = when
      }
      this.sources.push(node)
      return node
    }
  }

  if (options.hasPanner !== false) {
    FakeAudioContext.prototype.createPanner = function () {
      const node = new FakeAudioNode("panner", this)
      node.panningModel = "equalpower"
      node.distanceModel = "inverse"
      node.refDistance = 1
      node.maxDistance = 10000
      node.rolloffFactor = 1
      node.coneInnerAngle = 360
      node.coneOuterAngle = 360
      node.coneOuterGain = 0
      node.positionX = makeParam(0)
      node.positionY = makeParam(0)
      node.positionZ = makeParam(0)
      if (options.throwOnPannerConnect) {
        const origConnect = node.connect.bind(node)
        node.connect = (target) => {
          origConnect(target)
          throw new Error("Panner connect failed")
        }
      }
      return node
    }
  }

  if (options.hasStereoPanner !== false) {
    FakeAudioContext.prototype.createStereoPanner = function () {
      const node = new FakeAudioNode("stereoPanner", this)
      node.pan = makeParam(0)
      return node
    }
  }

  class FakeOfflineAudioContext extends FakeAudioContext {
    constructor(channels, length, sampleRate) {
      super({ sampleRate })
      this.channels = channels
      this.length = length
    }
    async startRendering() {
      return this.createBuffer(this.channels, this.length, this.sampleRate)
    }
  }

  const prev = {
    AudioContext: globalThis.AudioContext,
    webkitAudioContext: globalThis.webkitAudioContext,
    OfflineAudioContext: globalThis.OfflineAudioContext,
    document: globalThis.document,
    window: globalThis.window,
    navigator: globalThis.navigator,
  }

  if (options.useWebkitOnly) {
    delete globalThis.AudioContext
    globalThis.webkitAudioContext = FakeAudioContext
  } else {
    globalThis.AudioContext = FakeAudioContext
    delete globalThis.webkitAudioContext
  }
  globalThis.OfflineAudioContext = FakeOfflineAudioContext
  globalThis.document = doc
  globalThis.window = win
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: options.omitUserActivation ? {} : { userActivation: activation },
  })

  function fireAllEnded(ctx) {
    for (const s of [...ctx.sources]) {
      if (s.onended) {
        const cb = s.onended
        s.onended = null
        cb()
      }
    }
  }

  function restore() {
    process.off("unhandledRejection", onUnhandled)
    for (const [key, val] of Object.entries(prev)) {
      if (val === undefined) delete globalThis[key]
      else {
        Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: val })
      }
    }
  }

  return {
    contexts,
    doc,
    win,
    activation,
    unhandledRejections,
    fireAllEnded,
    restore,
    getUnclosedNodes(ctx) {
      return ctx.nodes.filter((n) => n.connected && !n.disconnected)
    },
  }
}

const core = await import(coreUrl)
const { bubble } = await import(bubbleUrl)

// 1. Default shared context across pipiu, playSound, SoundModule, attachSound, bindSounds; isolated createPipiu()
{
  const env = makeFakeEnv()
  try {
    core.pipiu.configure({ muted: false, volume: 0.4, overlap: false, spatial: true })
    const r1 = await core.pipiu.play("click")
    assert.equal(r1.status, "started")
    const r2 = await bubble.play()
    assert.equal(r2.status, "started")
    const r3 = await core.playSound(bubble)
    assert.equal(r3.status, "started")
    assert.equal(env.contexts.length, 1, "default playback must share one AudioContext")
    assert.equal(env.contexts[0].resumeCalls, 1, "should unlock shared context only once")

    const iso = core.createPipiu({ volume: 0.5 })
    const r4 = await iso.play("tap")
    assert.equal(r4.status, "started")
    assert.equal(env.contexts.length, 2, "createPipiu() must stay isolated")
    await iso.dispose()
    assert.equal(env.contexts[1].closeCalls, 1)
    assert.equal(
      env.contexts[0].closeCalls,
      0,
      "disposing isolated engine must not close shared context",
    )
    core.pipiu.stopAll()
    env.fireAllEnded(env.contexts[0])
    assert.equal(env.unhandledRejections.length, 0)
  } finally {
    env.restore()
  }
}

// 2. Cold-start non-gesture blocked without creating AudioContext
{
  const env = makeFakeEnv({ activation: { isActive: false, hasBeenActive: false } })
  try {
    const engine = core.createPipiu()
    const res = await engine.play("notification")
    assert.equal(res.status, "blocked")
    assert.equal(env.contexts.length, 0, "must not allocate AudioContext before user gesture")
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 3. Concurrent playback requests deduplicate unlock promise and respect overlap/maxPolyphony
{
  let resolveResume
  const env = makeFakeEnv({
    onResume(ctx) {
      return new Promise((resolve) => {
        resolveResume = () => {
          ctx.setState("running")
          resolve()
        }
      })
    },
  })
  try {
    const engine = core.createPipiu({ overlap: true, maxPolyphony: 2 })
    const p1 = engine.play("click")
    const p2 = engine.play("tap")
    const p3 = engine.play("pop")
    assert.equal(env.contexts.length, 1, "concurrent plays must create only 1 context")
    assert.equal(env.contexts[0].resumeCalls, 1, "concurrent plays must issue only 1 resume()")

    resolveResume()
    const [r1, r2, r3] = await Promise.all([p1, p2, p3])
    assert.equal(r1.status, "started")
    assert.equal(r2.status, "started")
    assert.equal(r3.status, "started")
    assert.equal(engine.activeCount, 2, "maxPolyphony=2 must trim oldest voice")
    assert.equal(await r1.playback.finished, "replaced")
    await engine.dispose()
    assert.equal(env.contexts[0].closeCalls, 1)
    assert.equal(env.doc.listenerCount(), 0, "must remove document listeners on dispose")
    assert.equal(env.win.listenerCount(), 0, "must remove window listeners on dispose")
    assert.equal(env.unhandledRejections.length, 0)
  } finally {
    env.restore()
  }
}

// 4. Stalled non-gesture unlock upgraded by trusted gesture
{
  let callIndex = 0
  const env = makeFakeEnv({
    omitUserActivation: false,
    activation: { isActive: false, hasBeenActive: false },
    onResume(ctx) {
      callIndex++
      if (callIndex === 1) return new Promise(() => {}) // hangs forever
      ctx.setState("running")
      return Promise.resolve()
    },
  })
  try {
    // Temporarily delete userActivation so first call simulates older Safari without userActivation API
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: {} })
    const engine = core.createPipiu()
    const stalled = engine.play("click")
    assert.equal(env.contexts[0].resumeCalls, 1)

    // Now user clicks inside a trusted gesture
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { userActivation: { isActive: true, hasBeenActive: true } },
    })
    const clicked = engine.play("pop")
    assert.equal(env.contexts[0].resumeCalls, 2, "trusted gesture must re-invoke resume()")
    const [r1, r2] = await Promise.all([stalled, clicked])
    assert.equal(r1.status, "started")
    assert.equal(r2.status, "started")
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 5. Rejecting resume() never triggers unhandled rejection, and watchdog times out cleanly
{
  const env = makeFakeEnv({
    onResume() {
      return Promise.reject(new Error("NotAllowedError"))
    },
  })
  try {
    const engine = core.createPipiu()
    const res = await engine.play("click")
    assert.equal(res.status, "blocked")
    await new Promise((r) => setTimeout(r, 20))
    assert.equal(env.unhandledRejections.length, 0)
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 6. Interrupted, suspended, closed, pagehide, visibilitychange recovery, and no delayed sounds
{
  let allowResume = true
  const env = makeFakeEnv({
    activation: { isActive: true, hasBeenActive: true },
    onResume(ctx) {
      if (!allowResume) return new Promise(() => {})
      ctx.setState("running")
      return Promise.resolve()
    },
  })
  try {
    const engine = core.createPipiu()
    const r1 = await engine.play("bubble")
    assert.equal(r1.status, "started")
    const ctx1 = env.contexts[0]

    // Simulate iOS Safari interruption
    ctx1.setState("interrupted")
    assert.equal(await r1.playback.finished, "interrupted")
    assert.equal(engine.activeCount, 0)

    // Returning to tab with visibilitychange recovers silently without blocking
    env.activation.isActive = false
    env.activation.hasBeenActive = true
    env.doc.visibilityState = "visible"
    const beforeResume = ctx1.resumeCalls
    env.doc.dispatch("visibilitychange")
    assert.equal(
      ctx1.resumeCalls,
      beforeResume + 1,
      "visibilitychange should attempt recovery after prior run",
    )
    assert.equal(ctx1.state, "running")
    assert.equal(engine.activeCount, 0, "recovery must never replay interrupted sounds")

    // Simulate pagehide interrupts active playback
    const r2 = await engine.play("sparkle")
    assert.equal(r2.status, "started")
    env.win.dispatch("pagehide", { persisted: true })
    assert.equal(await r2.playback.finished, "interrupted")
    assert.equal(engine.activeCount, 0)

    // Simulate bfcache pageshow recovery
    ctx1.setState("suspended")
    const beforePageShow = ctx1.resumeCalls
    env.win.dispatch("pageshow", { persisted: true })
    assert.equal(ctx1.resumeCalls, beforePageShow + 1)

    // Simulate external close -> detaches and next gesture recreates
    ctx1.setState("closed")
    assert.equal(env.doc.listenerCount(), 0)
    assert.equal(env.win.listenerCount(), 0)
    env.activation.isActive = true
    const r3 = await engine.play("tap")
    assert.equal(r3.status, "started")
    assert.equal(env.contexts.length, 2, "must recreate AudioContext after external close")
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 7. dispose() settles hung unlock immediately instead of waiting 1200ms
{
  const env = makeFakeEnv({
    onResume() {
      return new Promise(() => {})
    },
  })
  try {
    const engine = core.createPipiu()
    const t0 = Date.now()
    const pending = engine.play("click")
    await engine.dispose()
    const result = await pending
    const elapsed = Date.now() - t0
    assert.equal(result.status, "disposed")
    assert.ok(elapsed < 200, `dispose should settle pending unlock immediately (took ${elapsed}ms)`)
    assert.equal((await engine.play("click")).status, "disposed")
    assert.throws(() => engine.configure({ volume: 0.5 }))
  } finally {
    env.restore()
  }
}

// 8. Muted skips AudioContext creation and sets master gain to 0 when muting active context
{
  const env = makeFakeEnv()
  try {
    const engine = core.createPipiu({ muted: true })
    assert.equal((await engine.play("click")).status, "muted")
    assert.equal(env.contexts.length, 0, "muted engine must not allocate AudioContext")

    engine.configure({ muted: false, volume: 0.6 })
    assert.equal((await engine.play("click")).status, "started")
    const masterGain = env.contexts[0].nodes.find((n) => n.kind === "gain")
    engine.configure({ muted: true })
    const lastEvent = masterGain.gain.events.at(-1)
    assert.equal(lastEvent.v, 0, "muting active engine must ramp master gain to 0")
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 9. Stopping delayed voice never produces negative gain spike
{
  const env = makeFakeEnv({ throwOnDoubleStop: true })
  try {
    const engine = core.createPipiu({ overlap: true })
    const r = await engine.play("click", { delay: 1000 })
    assert.equal(r.status, "started")
    const ctx = env.contexts[0]
    ctx.currentTime = 0.05
    r.playback.stop()
    assert.equal(await r.playback.finished, "stopped")
    for (const node of ctx.nodes) {
      if (node.kind === "gain") {
        for (const ev of node.gain.events) {
          if (ev.v !== undefined) assert.ok(ev.v >= 0, `gain event went negative: ${ev.v}`)
        }
      }
    }
    assert.equal(env.getUnclosedNodes(ctx).length, 1, "only master gain should remain connected")
    await engine.dispose()
    assert.equal(env.getUnclosedNodes(ctx).length, 0, "dispose must disconnect master gain too")
  } finally {
    env.restore()
  }
}

// 10. Spatial modes (hrtf default, stereo, off, fallbacks, listener cached once, all 24 presets clean up)
{
  const env = makeFakeEnv()
  try {
    const engine = core.createPipiu({ overlap: false })
    assert.equal(engine.configuration.spatialMode, "hrtf")

    for (const preset of core.catalog) {
      const r = await engine.play(preset.id)
      assert.equal(r.status, "started", `preset ${preset.id} failed in hrtf mode`)
      env.fireAllEnded(env.contexts[0])
      assert.equal(await r.playback.finished, "ended")
    }
    const ctx = env.contexts[0]
    const pannerCount = ctx.nodes.filter((n) => n.kind === "panner").length
    assert.equal(pannerCount, 24, "all 24 presets must use HRTF panner by default")
    assert.equal(
      ctx.listener.positionX.events.length,
      1,
      "AudioListener must be configured only once per AudioContext",
    )
    assert.equal(env.getUnclosedNodes(ctx).length, 1, "only master gain should stay connected")

    // Switch to stereo mode
    engine.configure({ spatialMode: "stereo" })
    const beforeStereoPanners = ctx.nodes.filter((n) => n.kind === "panner").length
    const beforeStereoNodes = ctx.nodes.filter((n) => n.kind === "stereoPanner").length
    const rs = await engine.play("bubble")
    assert.equal(rs.status, "started")
    env.fireAllEnded(ctx)
    assert.equal(ctx.nodes.filter((n) => n.kind === "panner").length, beforeStereoPanners)
    assert.equal(ctx.nodes.filter((n) => n.kind === "stereoPanner").length, beforeStereoNodes + 1)

    // Switch to off mode: zero biquads/delays/panners added by spatial stage
    engine.configure({ spatialMode: "off" })
    const nodesBeforeOff = ctx.nodes.length
    const ro = await engine.play("pop")
    assert.equal(ro.status, "started")
    const added = ctx.nodes.slice(nodesBeforeOff)
    assert.equal(
      added.filter(
        (n) =>
          n.kind === "panner" ||
          n.kind === "stereoPanner" ||
          n.kind === "delay" ||
          n.kind === "merger",
      ).length,
      0,
    )
    env.fireAllEnded(ctx)

    // Validation checks
    assert.throws(() => engine.configure({ spatialMode: "surround" }), TypeError)
    assert.throws(() => engine.configure({ spatialMode: undefined }), TypeError)
    assert.throws(() => core.validateSoundOptions("click", { spatial: { mode: "bad" } }), TypeError)
    assert.deepEqual(core.validateSoundOptions("click", { spatial: { mode: "hrtf" } }), {})
    assert.deepEqual(core.validateSoundOptions("click", { spatial: { mode: "stereo" } }), {
      spatial: { mode: "stereo" },
    })
    assert.deepEqual(core.validateSoundOptions("click", { spatial: { mode: "off" } }), {
      spatial: { mode: "off" },
    })

    // Offline WAV rendering preserved for hrtf (2ch), stereo (2ch), and off (1ch)
    const bufHrtf = await core.renderSound("bubble", undefined, 44100)
    assert.equal(bufHrtf.numberOfChannels, 2)
    const bufStereo = await core.renderSound("bubble", { spatial: { mode: "stereo" } }, 48000)
    assert.equal(bufStereo.numberOfChannels, 2)
    const bufOff = await core.renderSound("bubble", { spatial: { mode: "off" } }, 44100)
    assert.equal(bufOff.numberOfChannels, 1)
    const wav = await core.exportWav("click", { spatial: false }, 44100)
    assert.ok(wav.byteLength > 44)
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 11. Equal-power ChannelMerger fallback allocates zero orphan nodes, and broken panner falls back cleanly
{
  const env = makeFakeEnv({ hasPanner: false, hasStereoPanner: false })
  try {
    const engine = core.createPipiu()
    const r = await engine.play("click")
    assert.equal(r.status, "started")
    const ctx = env.contexts[0]
    const orphans = ctx.nodes.filter((n) => !n.connected)
    assert.equal(orphans.length, 0, "equal-power fallback must not allocate orphan GainNodes")
    env.fireAllEnded(ctx)
    assert.equal(env.getUnclosedNodes(ctx).length, 1)
    await engine.dispose()
  } finally {
    env.restore()
  }

  const env2 = makeFakeEnv({ throwOnPannerConnect: true, hasStereoPanner: true })
  try {
    const engine = core.createPipiu()
    const r = await engine.play("click")
    assert.equal(r.status, "started")
    const ctx = env2.contexts[0]
    assert.equal(
      ctx.nodes.filter((n) => n.kind === "stereoPanner").length,
      1,
      "must fall back to StereoPannerNode",
    )
    env2.fireAllEnded(ctx)
    assert.equal(
      env2.getUnclosedNodes(ctx).length,
      1,
      "partial HRTF nodes must be disconnected on fallback",
    )
    await engine.dispose()
  } finally {
    env2.restore()
  }
}

// 12. Legacy webkitAudioContext without options support and void resume()
{
  const env = makeFakeEnv({
    useWebkitOnly: true,
    rejectOptionsObject: true,
    onResume(ctx) {
      ctx.setState("running")
      return undefined // void resume()
    },
  })
  try {
    const engine = core.createPipiu()
    const r = await engine.play("click")
    assert.equal(r.status, "started")
    assert.equal(env.contexts[0].options, undefined, "must retry without options on TypeError")
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 13. bindSounds data-pipiu-spatial="off" skips getBoundingClientRect, and "stereo" selects stereo mode
{
  const env = makeFakeEnv()
  try {
    let rectCalls = 0
    const makeEl = (attrs) => ({
      getAttribute: (k) => attrs[k] ?? null,
      getBoundingClientRect: () => {
        rectCalls++
        return { left: 100, top: 100, width: 40, height: 40 }
      },
      closest() {
        return this
      },
    })
    const listeners = new Map()
    const root = {
      addEventListener: (t, fn) => listeners.set(t, fn),
      removeEventListener: (t) => listeners.delete(t),
    }
    const engine = core.createPipiu()
    const unbind = core.bindSounds(root, { engine })
    const elOff = makeEl({ "data-pipiu-sound": "click", "data-pipiu-spatial": "off" })
    listeners.get("click")({ type: "click", target: elOff })
    await new Promise((r) => setTimeout(r, 10))
    assert.equal(rectCalls, 0, "mode='off' must skip getBoundingClientRect()")

    const elStereo = makeEl({ "data-pipiu-sound": "pop", "data-pipiu-spatial": "stereo" })
    listeners.get("click")({ type: "click", target: elStereo })
    await new Promise((r) => setTimeout(r, 10))
    assert.equal(rectCalls, 1)
    assert.equal(env.contexts[0].nodes.filter((n) => n.kind === "stereoPanner").length, 1)
    unbind()
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 14. Stress check: 200 overlapping/sequential cues leak zero voices and zero nodes
{
  const env = makeFakeEnv()
  try {
    const engine = core.createPipiu({ overlap: true, maxPolyphony: 4 })
    for (let i = 0; i < 200; i++) {
      const preset = core.catalog[i % core.catalog.length]
      const res = await engine.play(preset.id)
      assert.equal(res.status, "started")
      assert.ok(engine.activeCount <= 4)
      if (i % 5 === 4) env.fireAllEnded(env.contexts[0])
    }
    env.fireAllEnded(env.contexts[0])
    assert.equal(engine.activeCount, 0)
    const ctx = env.contexts[0]
    assert.equal(
      env.getUnclosedNodes(ctx).length,
      1,
      "only master gain should remain connected after 200 cues",
    )
    assert.equal(ctx.listener.positionX.events.length, 1)
    await engine.dispose()
    assert.equal(env.getUnclosedNodes(ctx).length, 0)
    assert.equal(env.unhandledRejections.length, 0)
  } finally {
    env.restore()
  }
}

// 15. Synchronous statechange during startUnlock must not leave stale pending promise
{
  const env = makeFakeEnv()
  try {
    const engine = core.createPipiu()
    const r1 = await engine.play("click")
    assert.equal(r1.status, "started")
    const ctx = env.contexts[0]
    assert.equal(ctx.resumeCalls, 1)
    ctx.setState("suspended")
    const r2 = await engine.play("tap")
    assert.equal(r2.status, "started")
    assert.equal(
      ctx.resumeCalls,
      2,
      "must call resume() again after suspend, not return stale pending",
    )
    await engine.dispose()
  } finally {
    env.restore()
  }
}

// 16. Watchdog timeout settles blocked and late rejection after timeout is swallowed cleanly
{
  let rejectLate
  const env = makeFakeEnv({
    onResume() {
      return new Promise((_, reject) => {
        rejectLate = () => reject(new Error("Late autoplay rejection"))
      })
    },
  })
  try {
    const engine = core.createPipiu()
    const t0 = Date.now()
    const res = await engine.play("click")
    const elapsed = Date.now() - t0
    assert.equal(res.status, "blocked")
    assert.ok(elapsed >= 1100, `watchdog should wait ~1200ms (waited ${elapsed}ms)`)
    rejectLate()
    await new Promise((r) => setTimeout(r, 30))
    assert.equal(env.unhandledRejections.length, 0, "late rejection after timeout must not leak")
    await engine.dispose()
  } finally {
    env.restore()
  }
}

console.log("PASS: All 16 @pipiu/core audio engine reliability and spatial tests passed.")
