import type { Page } from "@playwright/test"

export async function probe(page: Page) {
  await page.addInitScript(() => {
    window.contexts = []
    window.nodes = new Set()
    const { connect, disconnect } = AudioNode.prototype
    AudioNode.prototype.connect = new Proxy(connect, {
      apply(target, node, args) {
        if (node.context instanceof Native) window.nodes.add(node)
        return Reflect.apply(target, node, args)
      },
    })
    AudioNode.prototype.disconnect = new Proxy(disconnect, {
      apply(target, node, args) {
        window.nodes.delete(node)
        return Reflect.apply(target, node, args)
      },
    })
    const Native = AudioContext
    window.AudioContext = class extends Native {
      constructor(options?: AudioContextOptions) {
        super(options)
        window.contexts.push(this)
      }
      createGain() {
        const gain = super.createGain()
        if (!window.master || window.master.context !== this) {
          window.master = gain
          window.analyser = this.createAnalyser()
          gain.connect(window.analyser)
        }
        return gain
      }
    }
  })
}
