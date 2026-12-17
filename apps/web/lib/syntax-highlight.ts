type SyntaxTokenKind =
  | "plain"
  | "comment"
  | "string"
  | "keyword"
  | "type"
  | "function"
  | "number"
  | "tag"
  | "attr"
  | "command"
  | "punctuation"

interface SyntaxToken {
  kind: SyntaxTokenKind
  value: string
}

type HighlightLanguage =
  "ts" | "tsx" | "js" | "jsx" | "vue" | "html" | "sh" | "json" | "css" | "text"

const JS_KEYWORDS = new Set([
  "as",
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "default",
  "delete",
  "else",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "from",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "interface",
  "let",
  "new",
  "null",
  "of",
  "readonly",
  "return",
  "satisfies",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "type",
  "typeof",
  "undefined",
  "var",
  "void",
  "while",
])

const SHELL_COMMANDS = new Set([
  "npm",
  "pnpm",
  "yarn",
  "bun",
  "npx",
  "node",
  "git",
  "python3",
  "vercel",
  "cd",
  "mkdir",
  "export",
  "curl",
])

const LANGUAGE_LABELS: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  jsx: "JSX",
  vue: "Vue",
  html: "HTML",
  sh: "Shell",
  bash: "Shell",
  shell: "Shell",
  json: "JSON",
  css: "CSS",
}

const RE_WS = /\s/
const RE_SHELL_DELIM = /[\s"'|&;]/
const RE_ALPHA = /[A-Za-z]/
const RE_TAG_CHAR = /[A-Za-z0-9._-]/
const RE_DIGIT = /[0-9]/
const RE_WORD_PREV = /[A-Za-z0-9_$]/
const RE_NUM_CHAR = /[0-9._xXa-fA-F]/
const RE_IDENT_START = /[A-Za-z_$@:]/
const RE_IDENT_CHAR = /[A-Za-z0-9_$-]/
const RE_PASCAL = /^[A-Z][A-Za-z0-9_]*$/
const RE_PUNCT = /[{}()[\].,:;?+\-*/=<>!&|]/

const MAX_TOKEN_CACHE = 160
const tokenCache = new Map<string, readonly (readonly SyntaxToken[])[]>()

function normalizeLanguage(language?: string): HighlightLanguage {
  const key = (language ?? "text").trim().toLowerCase()
  switch (key) {
    case "ts":
    case "typescript":
      return "ts"
    case "tsx":
      return "tsx"
    case "js":
    case "javascript":
    case "mjs":
      return "js"
    case "jsx":
      return "jsx"
    case "vue":
      return "vue"
    case "html":
    case "xml":
      return "html"
    case "sh":
    case "bash":
    case "shell":
    case "zsh":
      return "sh"
    case "json":
      return "json"
    case "css":
      return "css"
    default:
      return "text"
  }
}

export function formatLanguageLabel(language?: string): string | undefined {
  if (!language) return undefined
  return LANGUAGE_LABELS[language.trim().toLowerCase()]
}

function pushToken(tokens: SyntaxToken[], kind: SyntaxTokenKind, value: string) {
  if (!value) return
  const prev = tokens[tokens.length - 1]
  if (prev && prev.kind === kind) {
    prev.value += value
  } else {
    tokens.push({ kind, value })
  }
}

function nextNonSpaceChar(line: string, from: number): string {
  let k = from
  while (k < line.length && RE_WS.test(line[k]!)) k++
  return k < line.length ? line[k]! : ""
}

function tokenizeShellLine(line: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = []
  let i = 0
  let seenWord = false

  while (i < line.length) {
    const ch = line[i]!

    if (ch === "#" && (i === 0 || RE_WS.test(line[i - 1]!))) {
      pushToken(tokens, "comment", line.slice(i))
      break
    }

    if (RE_WS.test(ch)) {
      let j = i + 1
      while (j < line.length && RE_WS.test(line[j]!)) j++
      pushToken(tokens, "plain", line.slice(i, j))
      i = j
      continue
    }

    if (ch === '"' || ch === "'") {
      let j = i + 1
      while (j < line.length && line[j] !== ch) {
        if (line[j] === "\\") j++
        j++
      }
      j = Math.min(line.length, j + 1)
      pushToken(tokens, "string", line.slice(i, j))
      i = j
      seenWord = true
      continue
    }

    if (ch === "|" || ch === "&" || ch === ";") {
      const next = line[i + 1] === ch ? 2 : 1
      pushToken(tokens, "punctuation", line.slice(i, i + next))
      i += next
      seenWord = false
      continue
    }

    let j = i
    while (j < line.length && !RE_SHELL_DELIM.test(line[j]!)) j++
    const word = line.slice(i, j)

    if (!seenWord && SHELL_COMMANDS.has(word)) {
      pushToken(tokens, "command", word)
    } else if (word.startsWith("-")) {
      pushToken(tokens, "attr", word)
    } else if (word.startsWith("@") || word.includes("/")) {
      pushToken(tokens, "string", word)
    } else if (word === "install" || word === "add" || word === "run" || word === "build") {
      pushToken(tokens, "keyword", word)
    } else {
      pushToken(tokens, "plain", word)
    }

    seenWord = true
    i = j
  }

  return tokens
}

function tokenizeCodeLine(
  line: string,
  state: { inBlockComment: boolean; inHtmlComment: boolean },
  allowHtmlTags: boolean,
): SyntaxToken[] {
  const tokens: SyntaxToken[] = []
  let i = 0

  while (i < line.length) {
    if (state.inBlockComment) {
      const end = line.indexOf("*/", i)
      if (end === -1) {
        pushToken(tokens, "comment", line.slice(i))
        return tokens
      }
      pushToken(tokens, "comment", line.slice(i, end + 2))
      state.inBlockComment = false
      i = end + 2
      continue
    }

    if (state.inHtmlComment) {
      const end = line.indexOf("-->", i)
      if (end === -1) {
        pushToken(tokens, "comment", line.slice(i))
        return tokens
      }
      pushToken(tokens, "comment", line.slice(i, end + 3))
      state.inHtmlComment = false
      i = end + 3
      continue
    }

    const ch = line[i]!
    const next = line[i + 1]

    if (allowHtmlTags && line.startsWith("<!--", i)) {
      const end = line.indexOf("-->", i + 4)
      if (end === -1) {
        pushToken(tokens, "comment", line.slice(i))
        state.inHtmlComment = true
        return tokens
      }
      pushToken(tokens, "comment", line.slice(i, end + 3))
      i = end + 3
      continue
    }

    if (ch === "/" && next === "/") {
      pushToken(tokens, "comment", line.slice(i))
      break
    }

    if (ch === "/" && next === "*") {
      const end = line.indexOf("*/", i + 2)
      if (end === -1) {
        pushToken(tokens, "comment", line.slice(i))
        state.inBlockComment = true
        return tokens
      }
      pushToken(tokens, "comment", line.slice(i, end + 2))
      i = end + 2
      continue
    }

    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1
      while (j < line.length && line[j] !== ch) {
        if (line[j] === "\\") j++
        j++
      }
      j = Math.min(line.length, j + 1)
      pushToken(tokens, "string", line.slice(i, j))
      i = j
      continue
    }

    if (
      allowHtmlTags &&
      ch === "<" &&
      (next === "/" || next === "!" || (next !== undefined && RE_ALPHA.test(next)))
    ) {
      const isClose = next === "/"
      const isDoctype = next === "!"
      pushToken(tokens, "punctuation", isClose ? "</" : isDoctype ? "<!" : "<")
      i += isClose || isDoctype ? 2 : 1
      let j = i
      while (j < line.length && RE_TAG_CHAR.test(line[j]!)) j++
      if (j > i) {
        pushToken(tokens, "tag", line.slice(i, j))
        i = j
      }
      continue
    }

    if (RE_DIGIT.test(ch) && (i === 0 || !RE_WORD_PREV.test(line[i - 1]!))) {
      let j = i + 1
      while (j < line.length && RE_NUM_CHAR.test(line[j]!)) j++
      pushToken(tokens, "number", line.slice(i, j))
      i = j
      continue
    }

    if (RE_IDENT_START.test(ch)) {
      let j = i + 1
      while (j < line.length && RE_IDENT_CHAR.test(line[j]!)) {
        if (line[j] === "-" && !allowHtmlTags) break
        j++
      }
      const word = line.slice(i, j)
      const following = nextNonSpaceChar(line, j)

      if (JS_KEYWORDS.has(word)) {
        pushToken(tokens, "keyword", word)
      } else if (allowHtmlTags && following === "=") {
        pushToken(tokens, "attr", word)
      } else if (following === "(") {
        pushToken(tokens, "function", word)
      } else if (RE_PASCAL.test(word)) {
        pushToken(tokens, "type", word)
      } else {
        pushToken(tokens, "plain", word)
      }

      i = j
      continue
    }

    if (RE_PUNCT.test(ch)) {
      pushToken(tokens, "punctuation", ch)
      i++
      continue
    }

    let j = i + 1
    while (j < line.length && RE_WS.test(line[j]!)) j++
    pushToken(tokens, "plain", line.slice(i, j))
    i = j
  }

  return tokens
}

export function tokenizeCode(code: string, language?: string): readonly (readonly SyntaxToken[])[] {
  const normalized = normalizeLanguage(language)
  const cacheKey = `${normalized}\0${code}`
  const cached = tokenCache.get(cacheKey)
  if (cached) {
    tokenCache.delete(cacheKey)
    tokenCache.set(cacheKey, cached)
    return cached
  }

  const lines = code.includes("\r") ? code.replace(/\r\n/g, "\n").split("\n") : code.split("\n")
  let result: SyntaxToken[][]

  if (normalized === "text") {
    result = lines.map((line) => (line ? [{ kind: "plain", value: line }] : []))
  } else if (normalized === "sh") {
    result = lines.map((line) => tokenizeShellLine(line))
  } else {
    const state = { inBlockComment: false, inHtmlComment: false }
    const allowHtmlTags =
      normalized === "html" || normalized === "vue" || normalized === "tsx" || normalized === "jsx"
    result = lines.map((line) => tokenizeCodeLine(line, state, allowHtmlTags))
  }

  if (tokenCache.size >= MAX_TOKEN_CACHE) {
    const oldest = tokenCache.keys().next().value
    if (oldest !== undefined) tokenCache.delete(oldest)
  }
  tokenCache.set(cacheKey, result)
  return result
}

export const SYNTAX_TOKEN_CLASSES: Record<SyntaxTokenKind, string> = {
  plain: "text-[#1F1F1F]",
  comment: "italic text-[#666666]",
  string: "text-[#3D3D3D]",
  keyword: "font-semibold text-[#0F0F0F]",
  type: "font-medium text-[#222222]",
  function: "font-medium text-[#141414]",
  number: "font-medium text-[#262626]",
  tag: "font-semibold text-[#0F0F0F]",
  attr: "text-[#404040]",
  command: "font-semibold text-[#0F0F0F]",
  punctuation: "text-[#5C5C5C]",
}
