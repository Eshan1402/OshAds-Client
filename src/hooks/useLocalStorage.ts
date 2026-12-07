import { useCallback, useMemo, useRef, useSyncExternalStore } from 'react'

// Values written this session, so state still works when storage is blocked (private mode).
const memory = new Map<string, string>()
const listeners = new Map<string, Set<() => void>>()
const read = (key: string) => {
  if (memory.has(key)) return memory.get(key)!
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/**
 * A value kept in localStorage, shared by every component using the same key.
 * The server, and the browser while it hydrates server HTML, use `initial`; the stored value follows right after.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const fallback = useRef(initial)
  const raw = useSyncExternalStore(
    useCallback(
      (cb: () => void) => {
        if (!listeners.has(key)) listeners.set(key, new Set())
        listeners.get(key)!.add(cb)
        return () => void listeners.get(key)!.delete(cb)
      },
      [key],
    ),
    () => read(key),
    () => null,
  )
  const value = useMemo(() => {
    try {
      return raw === null ? fallback.current : (JSON.parse(raw) as T)
    } catch {
      return fallback.current
    }
  }, [raw])
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const stored = read(key)
      const prev = stored === null ? fallback.current : (JSON.parse(stored) as T)
      const json = JSON.stringify(typeof next === 'function' ? (next as (p: T) => T)(prev) : next)
      memory.set(key, json)
      try {
        localStorage.setItem(key, json)
      } catch {
        /* kept in memory for this session */
      }
      listeners.get(key)?.forEach((l) => l())
    },
    [key],
  )
  return [value, set] as const
}
