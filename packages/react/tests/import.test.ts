import { expect, test } from "vitest"
import manifest from "../package.json"

test("the adapter imports without a DOM and shares its host's runtimes", async () => {
  expect(Object.keys(manifest.peerDependencies).sort()).toEqual(["@pipiu/core", "react"])
  expect(typeof window).toBe("undefined")
  await import("../src/index")
})
