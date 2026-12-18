import { SITE_GITHUB_URL } from "./site"

export const GITHUB_REPO_OWNER = "codeweb-dev"
export const GITHUB_REPO_NAME = "pipiu"
export const GITHUB_REPO_URL = SITE_GITHUB_URL
export const GITHUB_REPO_API_URL = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`

const SERVER_SUCCESS_TTL_MS = 15 * 60 * 1000
const SERVER_FAILURE_TTL_MS = 5 * 60 * 1000
const CLIENT_SUCCESS_TTL_MS = 30 * 60 * 1000
const CLIENT_FAILURE_TTL_MS = 10 * 60 * 1000
const REQUEST_TIMEOUT_MS = 4000
const SESSION_CACHE_KEY = "pipiu-github-stars-v1"

type StarCacheEntry = {
  count: number | null
  expiresAt: number
}

let serverCache: StarCacheEntry | null = null
let serverPending: Promise<number | null> | null = null

let clientCache: StarCacheEntry | null = null
let clientPending: Promise<number | null> | null = null

function parseStarCount(payload: unknown): number | null {
  if (typeof payload !== "object" || payload === null) return null
  const raw = (payload as { stargazers_count?: unknown }).stargazers_count
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw < 0) return null
  return Math.floor(raw)
}

function createAbortController(timeoutMs: number): {
  signal: AbortSignal
  cleanup: () => void
} {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(timer),
  }
}

async function fetchRepoStarCount(includeUserAgent: boolean): Promise<number | null> {
  const { signal, cleanup } = createAbortController(REQUEST_TIMEOUT_MS)
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    }
    if (includeUserAgent) {
      headers["User-Agent"] = "pipiu-web"
    }

    const response = await fetch(GITHUB_REPO_API_URL, {
      headers,
      signal,
    })
    if (!response.ok) return null
    const data: unknown = await response.json()
    return parseStarCount(data)
  } catch {
    return null
  } finally {
    cleanup()
  }
}

/**
 * Fetches and caches the public GitHub star count during static generation or server rendering.
 * Returns `null` when unavailable; never fabricates counts or uses private API tokens.
 */
export async function getGitHubStarCount(): Promise<number | null> {
  const now = Date.now()
  if (serverCache && serverCache.expiresAt > now) {
    return serverCache.count
  }

  if (!serverPending) {
    serverPending = fetchRepoStarCount(true)
      .then((count) => {
        const ttl = count !== null ? SERVER_SUCCESS_TTL_MS : SERVER_FAILURE_TTL_MS
        serverCache = { count, expiresAt: Date.now() + ttl }
        return count
      })
      .finally(() => {
        serverPending = null
      })
  }

  return serverPending
}

function readSessionStarCache(): StarCacheEntry | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== "object" || parsed === null) return null
    const { count, expiresAt } = parsed as { count?: unknown; expiresAt?: unknown }
    if (typeof expiresAt !== "number" || !Number.isFinite(expiresAt)) return null
    if (count !== null && (typeof count !== "number" || !Number.isFinite(count) || count < 0)) {
      return null
    }
    return { count: count === null ? null : Math.floor(count), expiresAt }
  } catch {
    return null
  }
}

function writeSessionStarCache(entry: StarCacheEntry): void {
  try {
    window.sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(entry))
  } catch {
    /* Ignore storage access errors in private browsing or restricted contexts. */
  }
}

/**
 * Retrieves the public GitHub star count in the browser with in-memory and sessionStorage caching.
 * Call only inside client effects after hydration.
 */
export async function fetchClientGitHubStarCount(): Promise<number | null> {
  const now = Date.now()
  if (clientCache && clientCache.expiresAt > now) {
    return clientCache.count
  }

  const stored = readSessionStarCache()
  if (stored && stored.expiresAt > now) {
    clientCache = stored
    return stored.count
  }

  if (!clientPending) {
    clientPending = fetchRepoStarCount(false)
      .then((count) => {
        const ttl = count !== null ? CLIENT_SUCCESS_TTL_MS : CLIENT_FAILURE_TTL_MS
        const entry: StarCacheEntry = { count, expiresAt: Date.now() + ttl }
        clientCache = entry
        writeSessionStarCache(entry)
        return count
      })
      .finally(() => {
        clientPending = null
      })
  }

  return clientPending
}

/**
 * Formats a repository star count compactly and deterministically across server and client.
 */
export function formatGitHubStarCount(count: number): string {
  const safeCount = Math.max(0, Math.floor(count))
  if (safeCount < 1000) return String(safeCount)
  if (safeCount < 10_000) {
    return `${(safeCount / 1000).toFixed(1).replace(/\.0$/, "")}k`
  }
  if (safeCount < 1_000_000) {
    return `${Math.round(safeCount / 1000)}k`
  }
  return `${(safeCount / 1_000_000).toFixed(1).replace(/\.0$/, "")}m`
}
