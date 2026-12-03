import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { measurePage, track } from '@/lib/track'
import { useForcedTheme } from '@/context/ThemeContext'
import { SignOutDialog } from '@/components/auth/SignOut'
import { SearchOverlay } from '@/components/search/SearchOverlay'
import { PageLoader } from './PageLoader'
import { PublicFooter } from './PublicFooter'
import { PublicNav } from './PublicNav'
import { ScrollToTop } from './ScrollToTop'
import { CookieConsent } from './CookieConsent'

export function PublicLayout() {
  const { pathname } = useLocation()
  useForcedTheme('light') // the public site is always light; the dashboard keeps the user's theme
  // Public pages only; staff dashboard views are not traffic.
  useEffect(() => {
    track('page_view')
    return measurePage()
  }, [pathname])
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-bg">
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
