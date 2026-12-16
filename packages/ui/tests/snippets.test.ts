import { fileURLToPath } from "node:url"
import ts from "typescript"
import { expect, test } from "vitest"
import { buttonCode, integrationExamples } from "../../../apps/web/lib/sounds"

test("generated default and edited snippets compile against the built workspace declarations", () => {
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    allowJs: true,
    checkJs: true,
    noEmit: true,
    skipLibCheck: true,
  }
  const web = fileURLToPath(new URL("../../../apps/web/", import.meta.url))
  const files = new Map<string, string>()
  for (const [index, edits] of [
    {},
    { volume: 0.8, waveform: "triangle" as const, duration: 150 },
  ].entries()) {
    files.set(web + "home" + index + ".js", buttonCode("bubble", index ? 0.75 : 1))
    const code = integrationExamples("bubble", edits)
    files.set(web + "fixture" + index + ".js", code.JavaScript)
    files.set(web + "typed" + index + ".ts", code.TypeScript)
    files.set(web + "component" + index + ".tsx", code.React)
  }
  const host = ts.createCompilerHost(options)
  const readFile = host.readFile
  host.readFile = (file) => files.get(file) ?? readFile(file)
  const program = ts.createProgram([...files.keys()], options, host)
  expect(
    ts
      .getPreEmitDiagnostics(program)
      .map(({ messageText }) => ts.flattenDiagnosticMessageText(messageText, "\n")),
  ).toEqual([])
})
