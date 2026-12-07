import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ThemePreference = 'light' | 'dark' | 'system'

interface ThemeCtx {
  preference: ThemePreference
  resolved: 'light' | 'dark'
  setPreference: (p: ThemePreference) => void
  toggle: () => void
  /** A layout can pin the theme while it is mounted (the public site is always light). */
  setForced: (t: 'light' | 'dark' | null) => void
}

const Ctx = createContext<ThemeCtx | null>(null)
const KEY = 'adwin:theme'

function systemDark() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPref] = useState<ThemePreference>(() => {
    try {
      return (localStorage.getItem(KEY) as ThemePreference) || 'system'
    } catch {
      return 'system'
    }
  })
  const [sys, setSys] = useState(systemDark)
  const [forced, setForced] = useState<'light' | 'dark' | null>(null)

  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const fn = () => setSys(mql.matches)
    mql.addEventListener('change', fn)
    return () => mql.removeEventListener('change', fn)
  }, [])

  const resolved = forced ?? (preference === 'system' ? (sys ? 'dark' : 'light') : preference)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0A0D14' : '#FFFFFF')
  }, [resolved])

  const setPreference = useCallback((p: ThemePreference) => {
    setPref(p)
    try {
      localStorage.setItem(KEY, p)
    } catch {
      /* ignore */
    }
  }, [])

  const toggle = useCallback(() => setPreference(resolved === 'dark' ? 'light' : 'dark'), [resolved, setPreference])

  const value = useMemo(() => ({ preference, resolved, setPreference, toggle, setForced }), [preference, resolved, setPreference, toggle])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useTheme() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}

/** Pins the theme while the calling component is mounted, then hands control back to the user's setting. */
export function useForcedTheme(theme: 'light' | 'dark') {
  const { setForced } = useTheme()
  useEffect(() => {
    setForced(theme)
    return () => setForced(null)
  }, [theme, setForced])
}
