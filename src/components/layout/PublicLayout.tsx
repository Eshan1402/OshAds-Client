import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { measurePage, track } from '@/lib/track'
import { gsap, startReveal, startSmoothScroll } from '@/lib/scroll'
import { useForcedTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import { loadDb } from '@/services/api'
import { queryClient } from '@/services/queryClient'
import { SignOutDialog } from '@/components/auth/SignOut'
import { SearchOverlay } from '@/components/search/SearchOverlay'
import { PageLoader } from './PageLoader'
import { PublicFooter } from './PublicFooter'
import { PublicNav } from './PublicNav'
import { ScrollToTop } from './ScrollToTop'
import { CookieConsent } from './CookieConsent'

export function PublicLayout() {
  const { pathname } = useLocation()
  useForcedTheme('light') // the public site has its own theme (html.site); the dashboard keeps the user's
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    document.documentElement.classList.add('site')
    const stopScroll = startSmoothScroll()
    const stopReveal = startReveal()
    // Reading progress: a 2px line that fills as the page scrolls.
    const progress = gsap.to(bar.current, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
    return () => {
      progress.scrollTrigger?.kill()
      progress.kill()
      stopReveal()
      stopScroll()
      document.documentElement.classList.remove('site')
    }
  }, [])
  // Campaigns start, pause and end at any time, and the server re-checks which apps are live every 30 s.
  // Keep an open tab current: reload the catalogue every minute and whenever the visitor comes back to it.
  const { isAuthenticated } = useAuth()
  useEffect(() => {
    const refresh = () => {
      if (document.hidden) return
      loadDb(isAuthenticated ? 'staff' : 'public').then(() => queryClient.invalidate('apps'), () => {})
    }
    const t = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [isAuthenticated])
  // Public pages only; staff dashboard views are not traffic.
  useEffect(() => {
    track('page_view')
    return measurePage()
  }, [pathname])
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip bg-bg text-fg">
      <div ref={bar} className="site-progress" aria-hidden />
      <div className="site-grain" aria-hidden />
      <ScrollToTop />
      <PublicNav />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <PublicFooter />
      <SearchOverlay />
      <SignOutDialog />
      <CookieConsent />
    </div>
  )
}
