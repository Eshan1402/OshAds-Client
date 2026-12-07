import { Cookie } from 'lucide-react'
import { useEffect, useState } from 'react'

const KEY = 'osh:consent'
const OPEN_EVENT = 'osh:cookie-settings'

const readChoice = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return 'denied' // storage blocked: don't nag on every page
  }
}
// Browsers that already say "don't track me" are treated as a decline and never asked.
const signalsOptOut = () => {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  return !!nav.globalPrivacyControl || nav.doNotTrack === '1'
}

/** Reopens the banner (footer "Cookie settings" link). */
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT))

/**
 * Asks once whether we may set a first-party cookie that recognises returning visitors.
 * The server sets or clears the cookie (httpOnly); without it, counting stays cookieless.
 */
export function CookieConsent() {
  // Decided after hydration: the server can't see this browser's choice, and its HTML has no banner.
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(!readChoice() && !signalsOptOut())
    const show = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, show)
    return () => window.removeEventListener(OPEN_EVENT, show)
  }, [])

  const choose = (accept: boolean) => {
    try {
      localStorage.setItem(KEY, accept ? 'granted' : 'denied')
    } catch {
      /* the server cookie still reflects the choice */
    }
    fetch('/api/consent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accept }) }).catch(() => {})
    setOpen(false)
  }

  if (!open) return null
  return (
    <>
      {/* Room at the end of the page so the bar never hides the last links. */}
      <div className="cookie-spacer h-[76px] sm:h-[120px]" aria-hidden />
      <div
        role="dialog"
        aria-live="polite"
        aria-label="Cookie preferences"
        // Phones: a slim full-width bar (under 15% of the screen) that sits above a page's sticky CTA (see .cookie-bar in index.css).
        className="cookie-bar fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_-20px_rgb(10_20_48/0.35)] sm:border-0 sm:bg-transparent sm:p-4 sm:shadow-none"
      >
        <div className="mx-auto flex max-w-3xl items-center gap-3 sm:gap-5 sm:rounded-3xl sm:border sm:border-line sm:bg-surface sm:p-5 sm:shadow-[0_24px_60px_-24px_rgb(10_20_48/0.45)]">
          <Cookie className="hidden size-6 shrink-0 text-accent-text sm:block" aria-hidden />
          <p className="flex-1 text-xs leading-snug text-muted sm:text-[13px] sm:leading-relaxed">
            <span className="font-semibold text-fg">Can we remember you?</span>{' '}
            <span className="sm:hidden">One OshAds cookie to spot return visits. No ad cookies.</span>
            <span className="hidden sm:inline">
              One cookie from OshAds (no ad or third-party cookies) lets us tell when you come back, so we can count real visitors and improve the site.
              Decline and we still count visits, just without recognising you.
            </span>
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => choose(false)} className="h-10 rounded-full border border-line px-3.5 text-[13px] font-medium text-fg transition hover:bg-surface-2 sm:px-4 sm:text-sm">
              Decline
            </button>
            <button type="button" onClick={() => choose(true)} className="h-10 rounded-full bg-fg px-4 text-[13px] font-semibold text-bg transition active:scale-[0.97] sm:px-5 sm:text-sm">
              Accept
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
