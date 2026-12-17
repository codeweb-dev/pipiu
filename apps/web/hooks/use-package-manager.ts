"use client"

import { useCallback, useEffect, useSyncExternalStore } from "react"

export const PACKAGE_MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const
export type PackageManager = (typeof PACKAGE_MANAGERS)[number]

export const PACKAGE_MANAGER_STORAGE_KEY = "pipiu-package-manager"
export const DEFAULT_PACKAGE_MANAGER: PackageManager = "npm"

let currentManager: PackageManager = DEFAULT_PACKAGE_MANAGER
let hasHydratedStorage = false
const listeners = new Set<() => void>()

function isPackageManager(value: unknown): value is PackageManager {
  return typeof value === "string" && (PACKAGE_MANAGERS as readonly string[]).includes(value)
}

function notify() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): PackageManager {
  return currentManager
}

function getServerSnapshot(): PackageManager {
  return DEFAULT_PACKAGE_MANAGER
}

function hydrateFromStorage() {
  if (hasHydratedStorage || typeof window === "undefined") return
  hasHydratedStorage = true
  try {
    const saved = window.localStorage.getItem(PACKAGE_MANAGER_STORAGE_KEY)
    if (isPackageManager(saved) && saved !== currentManager) {
      currentManager = saved
      notify()
    }
  } catch {
    /* Ignore restricted storage contexts. */
  }
}

export function setStoredPackageManager(next: PackageManager) {
  hasHydratedStorage = true
  if (currentManager !== next) {
    currentManager = next
    notify()
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PACKAGE_MANAGER_STORAGE_KEY, next)
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }
}

export function formatInstallCommand(manager: PackageManager, packages: readonly string[]): string {
  const pkgList = packages.join(" ")
  switch (manager) {
    case "npm":
      return `npm install ${pkgList}`
    case "pnpm":
      return `pnpm add ${pkgList}`
    case "yarn":
      return `yarn add ${pkgList}`
    case "bun":
      return `bun add ${pkgList}`
  }
}

export function usePackageManager() {
  const manager = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  useEffect(() => {
    hydrateFromStorage()

    function handleStorage(event: StorageEvent) {
      if (event.key !== PACKAGE_MANAGER_STORAGE_KEY) return
      if (isPackageManager(event.newValue) && event.newValue !== currentManager) {
        currentManager = event.newValue
        notify()
      }
    }

    window.addEventListener("storage", handleStorage)
    return () => window.removeEventListener("storage", handleStorage)
  }, [])

  const setManager = useCallback((next: PackageManager) => {
    setStoredPackageManager(next)
  }, [])

  return { manager, setManager }
}
