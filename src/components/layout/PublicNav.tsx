import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, LayoutDashboard, LogOut, Menu as MenuIcon, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/utils/cn'
import { AccountMenu, requestSignOut } from '@/components/auth/SignOut'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { useFocusTrap } from '@/components/ui/Modal'
import { searchStore } from '@/components/search/searchStore'

type Audience = 'users' | 'brands'

/** Each side of the site gets its own menu: people looking for apps, and brands looking for installs. */
const LINKS: Record<Audience, Array<{ to: string; label: string; end?: boolean }>> = {
  users: [
    { to: '/explore', label: 'Explore' },
    { to: '/categories', label: 'Categories' },
    { to: '/games', label: 'Games' },
    { to: '/rewards', label: 'Rewards' },
    { to: '/blog', label: 'Blog' },
  ],
  brands: [
    { to: '/brands#services', label: 'Services' },
    { to: '/brands#how', label: 'How it works' },
    { to: '/brands#coverage', label: 'Coverage' },
    { to: '/brands#contact', label: 'Contact' },
  ],
}

export const audienceOf = (pathname: string): Audience => (pathname.startsWith('/brands') ? 'brands' : 'users')

/** The "For users | For brands" switch. Each half is a real link, so it works without JavaScript and is crawlable. */
function AudienceSwitch({ audience, className }: { audience: Audience; className?: string }) {
  return (
    <div className={cn('rounded-full bg-surface-2 p-[3px] text-[13px] font-medium', className)} role="group" aria-label="Site for">
      {(['users', 'brands'] as const).map((a) => (
        <Link
          key={a}
          to={a === 'users' ? '/' : '/brands'}
          aria-current={audience === a ? 'page' : undefined}
          className={cn(
            'inline-block rounded-full px-3.5 py-1.5 transition-colors duration-500',
            audience === a ? 'bg-fg text-bg shadow-sm' : 'text-muted hover:text-fg',
          )}
        >
          {a === 'users' ? 'For users' : 'For brands'}
        </Link>
      ))}
    </div>
  )
}

export function PublicNav() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const audience = audienceOf(location.pathname)
  const links = LINKS[audience]
  const sheet = useRef<HTMLDivElement>(null)
  useFocusTrap(mobileOpen, sheet, () => setMobileOpen(false))
  useEffect(() => setMobileOpen(false), [location.pathname, location.hash])
  // Clear over the top of the page, a frosted pill once the visitor scrolls; it steps aside while
  // they read down the page and comes back as soon as they scroll up.
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setSolid(y > 24)
      if (Math.abs(y - last) > 6) setHidden(y > last && y > 320)
      last = y
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const isActive = (to: string) => {
    const [path, hash] = to.split('#')
    return hash ? location.pathname === path && location.hash === `#${hash}` : location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  return (
    <header className={cn('sticky top-0 z-40 px-3 pt-3 transition-transform duration-700 ease-[var(--ease-out-expo)] sm:px-5', hidden && !mobileOpen && '-translate-y-[130%]')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-semibold">
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className={cn(
          'mx-auto flex h-16 w-full max-w-[1280px] items-center gap-5 rounded-full border pl-5 pr-2 transition-[background-color,border-color,box-shadow] duration-700 ease-[var(--ease-out-expo)] sm:pl-6',
          solid ? 'border-line bg-surface/80 shadow-[0_18px_40px_-28px_rgb(28_24_18/0.45)] backdrop-blur-xl backdrop-saturate-150' : 'border-transparent bg-transparent',
        )}
      >
        <Link to={audience === 'brands' ? '/brands' : '/'} aria-label="OshAds home" className="flex min-h-11 shrink-0 items-center">
          <Logo className="h-8" />
        </Link>
        <AudienceSwitch audience={audience} className="hidden md:inline-flex" />

        <ul className="hidden items-center gap-1 lg:ml-auto lg:flex">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={cn('relative block rounded-full px-3.5 py-2 text-[14px] transition-colors duration-500', isActive(l.to) ? 'bg-surface-2 text-fg' : 'text-muted hover:text-fg')}
                aria-current={isActive(l.to) ? 'page' : undefined}
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 lg:ml-4">
          {audience === 'users' && (
            <button onClick={searchStore.open} className="grid size-12 place-items-center rounded-full text-muted transition-colors duration-500 hover:bg-surface-2 hover:text-fg" aria-label="Search apps">
              <Search className="size-[18px]" />
            </button>
          )}
          <div className="hidden items-center gap-2 sm:flex">
            {isAuthenticated ? (
              <>
                <ButtonLink to="/dashboard" size="sm" variant="outline" leftIcon={<LayoutDashboard className="size-3.5" />}>
                  Dashboard
                </ButtonLink>
                <AccountMenu variant="public" />
              </>
            ) : audience === 'brands' ? (
              <a href="/brands#contact" className="inline-flex h-12 items-center rounded-full bg-fg px-6 text-sm font-medium text-bg transition-colors duration-500 hover:bg-accent">Talk to us</a>
            ) : (
              <Link to="/login" className="inline-flex h-12 items-center rounded-full bg-fg px-6 text-sm font-medium text-bg transition-colors duration-500 hover:bg-accent">Manager login</Link>
            )}
          </div>
          <button onClick={() => setMobileOpen(true)} className="grid size-12 place-items-center rounded-full bg-fg text-bg lg:hidden" aria-label="Open menu" aria-expanded={mobileOpen}>
            <MenuIcon className="size-5" />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-50 flex flex-col bg-bg lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="flex h-[76px] items-center justify-between px-6 pt-3 sm:px-9">
              <Logo className="h-8" />
              <button onClick={() => setMobileOpen(false)} className="grid size-12 place-items-center rounded-full bg-fg text-bg" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <div className="container-page mt-5">
              <AudienceSwitch audience={audience} className="flex w-full [&>a]:flex-1 [&>a]:text-center" />
            </div>
            <ul className="container-page mt-4 flex flex-col">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={cn('serif flex items-center justify-between border-b border-line py-4 text-[clamp(2.4rem,11vw,3.5rem)]', isActive(l.to) ? 'text-accent' : 'text-fg')}>
                    {l.label}
                    <ArrowRight className="size-4 text-subtle" />
                  </Link>
                </li>
              ))}
              {audience === 'users' && (
                <li>
                  <button
                    onClick={() => {
                      setMobileOpen(false)
                      searchStore.open()
                    }}
                    className="serif flex w-full items-center justify-between border-b border-line py-4 text-[clamp(2.4rem,11vw,3.5rem)] text-fg"
                  >
                    Search apps
                    <Search className="size-4 text-subtle" />
                  </button>
                </li>
              )}
            </ul>
            <div className="container-page mt-auto space-y-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {audience === 'brands' && !isAuthenticated && (
                <ButtonLink to="/brands#contact" size="lg" className="w-full">Talk to us</ButtonLink>
              )}
              <ButtonLink to={isAuthenticated ? '/dashboard' : '/login'} size="lg" variant="outline" className="w-full">
                {isAuthenticated ? 'Open dashboard' : 'Manager login'}
              </ButtonLink>
              {isAuthenticated && (
                <Button
                  variant="ghost"
                  size="lg"
                  className="w-full text-danger hover:bg-danger-soft hover:text-danger"
                  leftIcon={<LogOut className="size-4" />}
                  onClick={() => {
                    setMobileOpen(false)
                    requestSignOut()
                  }}
                >
                  Sign out
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
