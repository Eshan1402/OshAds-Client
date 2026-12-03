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
    { to: '/#games', label: 'Games' },
    { to: '/rewards', label: 'Rewards' },
    { to: '/blog', label: 'Guides' },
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
    <div className={cn('rounded-full border border-line bg-surface-2 p-1 text-[13px] font-semibold', className)} role="group" aria-label="Site for">
      {(['users', 'brands'] as const).map((a) => (
        <Link
          key={a}
          to={a === 'users' ? '/' : '/brands'}
          aria-current={audience === a ? 'page' : undefined}
          className={cn(
            'rounded-full px-3.5 py-1.5 transition-colors duration-200',
            audience === a ? 'bg-surface text-fg shadow-[0_1px_3px_rgb(10_20_48/0.12)]' : 'text-muted hover:text-fg',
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

  const isActive = (to: string) => {
    const [path, hash] = to.split('#')
    return hash ? location.pathname === path && location.hash === `#${hash}` : location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-xl backdrop-saturate-150">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-semibold">
        Skip to content
      </a>
      <nav aria-label="Main" className="container-page mx-auto flex h-[72px] max-w-[1200px] items-center gap-6">
        <Link to={audience === 'brands' ? '/brands' : '/'} aria-label="OshAds home" className="flex min-h-11 shrink-0 items-center">
          <Logo className="h-9" />
        </Link>
        <AudienceSwitch audience={audience} className="hidden md:inline-flex" />

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={cn('block rounded-full px-3.5 py-2 text-sm font-medium transition-colors', isActive(l.to) ? 'bg-surface-2 text-fg' : 'text-muted hover:text-fg')}
                aria-current={isActive(l.to) ? 'page' : undefined}
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          {audience === 'users' && (
            <button onClick={searchStore.open} className="grid size-10 place-items-center rounded-full border border-line text-muted transition hover:border-line-strong hover:text-fg" aria-label="Search apps">
              <Search className="size-[18px]" />
            </button>
          )}
          <div className="hidden items-center gap-2 sm:flex">
            {isAuthenticated ? (
              <>
                <ButtonLink to="/dashboard" size="sm" variant="outline" className="rounded-full" leftIcon={<LayoutDashboard className="size-3.5" />}>
                  Dashboard
                </ButtonLink>
                <AccountMenu variant="public" />
              </>
            ) : audience === 'brands' ? (
              <a href="/brands#contact" className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgb(27_63_208/0.8)] transition hover:bg-accent-hover">Talk to us</a>
            ) : (
              <Link to="/login" className="px-2 text-sm font-medium text-muted transition-colors hover:text-fg">Manager login</Link>
            )}
          </div>
          <button onClick={() => setMobileOpen(true)} className="grid size-10 place-items-center rounded-full border border-line text-fg transition hover:border-line-strong lg:hidden" aria-label="Open menu" aria-expanded={mobileOpen}>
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
            className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="container-page flex h-16 items-center justify-between border-b border-line">
              <Logo className="h-9" />
              <button onClick={() => setMobileOpen(false)} className="grid size-10 place-items-center rounded-lg text-fg hover:bg-surface-2" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <div className="container-page mt-5">
              <AudienceSwitch audience={audience} className="flex w-full [&>a]:flex-1 [&>a]:text-center" />
            </div>
            <ul className="container-page mt-4 flex flex-col">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={cn('flex items-center justify-between border-b border-line py-4 text-lg font-semibold', isActive(l.to) ? 'text-accent-text' : 'text-fg')}>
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
                    className="flex w-full items-center justify-between border-b border-line py-4 text-lg font-semibold text-fg"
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
