import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { openCookieSettings } from './CookieConsent'
import { useStaggerReveal } from '@/hooks/useStaggerReveal'
import { Logo } from '@/components/ui/Logo'

export function PublicFooter() {
  const cols = useRef<HTMLDivElement>(null)
  useStaggerReveal(cols)
  return (
    <footer className="border-t border-line bg-surface-2">
      <div ref={cols} className="container-page mx-auto grid max-w-[1200px] gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div data-reveal>
          <Logo className="h-11" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            OshAds helps people find apps worth installing, and helps app brands reach the people looking for them.
          </p>
          <p className="mt-5 max-w-xs text-xs leading-relaxed text-subtle">
            Some listings are paid campaigns. Every app is checked before it is listed.
          </p>
        </div>
        <FooterCol title="For users" links={[['/explore', 'Explore apps'], ['/categories', 'Categories'], ['/rewards', 'Rewards'], ['/blog', 'Guides']]} />
        <FooterCol title="For brands" links={[['/brands', 'Grow your app'], ['/brands#services', 'Services'], ['/brands#how', 'How it works'], ['/brands#contact', 'Contact us']]} />
        <FooterCol title="Company" links={[['/about', 'About OshAds'], ['/about#trust', 'How we review apps'], ['/login', 'Manager login']]} />
      </div>
      <div className="border-t border-line">
        <div className="container-page mx-auto flex max-w-[1200px] flex-col gap-2 py-5 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Oshads Media LLC, 16192 Coastal Highway, Lewes, Delaware 19958, USA</p>
          <p className="flex flex-wrap gap-x-4">
            <Link to="/about#privacy" className="inline-flex min-h-10 items-center hover:text-fg sm:min-h-0">Privacy</Link>
            <Link to="/about#terms" className="inline-flex min-h-10 items-center hover:text-fg sm:min-h-0">Terms</Link>
            <button type="button" onClick={openCookieSettings} className="inline-flex min-h-10 items-center hover:text-fg sm:min-h-0">Cookie settings</button>
            <Link to="/about#trust" className="inline-flex min-h-10 items-center hover:text-fg sm:min-h-0">Advertising disclosure</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div data-reveal>
      <h3 className="text-sm font-semibold text-fg">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map(([to, label]) => (
          <li key={to}>
            <Link to={to} className="inline-flex min-h-10 items-center text-sm text-muted transition-colors hover:text-fg sm:min-h-0">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
