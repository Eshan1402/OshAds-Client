import { Link } from 'react-router-dom'
import { openCookieSettings } from './CookieConsent'
import { Container, Cta } from '@/components/site/Site'

const COLUMNS: Array<[string, Array<[string, string]>]> = [
  ['For users', [['/explore', 'Explore apps'], ['/categories', 'Categories'], ['/rewards', 'Rewards'], ['/blog', 'Guides']]],
  ['For brands', [['/brands', 'Grow your app'], ['/brands#services', 'Services'], ['/brands#how', 'How it works'], ['/brands#contact', 'Contact us']]],
  ['Company', [['/about', 'About OshAds'], ['/about#trust', 'How we review apps'], ['/login', 'Manager login']]],
]

/** The ink footer that closes every public page. */
export function PublicFooter() {
  return (
    <footer className="relative isolate overflow-hidden bg-night text-white">
      <div className="pointer-events-none absolute -left-40 -top-56 -z-10 size-[560px] rounded-full bg-[radial-gradient(circle,rgb(27_63_208/0.35),transparent_65%)]" aria-hidden />
      <Container className="py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <img src="/brand/oshads-logo-dark.png" alt="OshAds, driven by results" className="h-11 w-auto" />
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/65">
              We help people find apps worth installing, and help app brands reach the people looking for them.
            </p>
            <Cta to="/brands" variant="outline-light" className="mt-8">Grow your app</Cta>
          </div>
          <div className="grid gap-10 sm:grid-cols-3">
            {COLUMNS.map(([title, links]) => (
              <div key={title}>
                <h3 className="text-sm font-semibold text-white">{title}</h3>
                <ul className="mt-5 space-y-3">
                  {links.map(([to, label]) => (
                    <li key={to}>
                      <Link to={to} className="inline-flex min-h-10 items-center text-sm text-white/60 transition-colors hover:text-white sm:min-h-0">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-14 max-w-2xl text-xs leading-relaxed text-white/45">
          Some listings are paid campaigns. Every app is checked before it is listed, and ratings shown come from the public app stores.
        </p>
        <div className="mt-6 flex flex-col gap-3 border-t border-night-line pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Oshads Media LLC, 16192 Coastal Highway, Lewes, Delaware 19958, USA</p>
          <p className="flex flex-wrap gap-x-5">
            <Link to="/about#privacy" className="inline-flex min-h-10 items-center hover:text-white sm:min-h-0">Privacy</Link>
            <Link to="/about#terms" className="inline-flex min-h-10 items-center hover:text-white sm:min-h-0">Terms</Link>
            <button type="button" onClick={openCookieSettings} className="inline-flex min-h-10 items-center hover:text-white sm:min-h-0">Cookie settings</button>
            <Link to="/about#trust" className="inline-flex min-h-10 items-center hover:text-white sm:min-h-0">Advertising disclosure</Link>
          </p>
        </div>
      </Container>
    </footer>
  )
}
