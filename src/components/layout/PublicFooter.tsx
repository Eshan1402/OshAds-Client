import { Link } from 'react-router-dom'
import { SilkLines } from '@/components/motion/SilkLines'
import { openCookieSettings } from './CookieConsent'
import { Container, Cta } from '@/components/site/Site'

const COLUMNS: Array<[string, Array<[string, string]>]> = [
  ['For users', [['/explore', 'Explore apps'], ['/categories', 'Categories'], ['/games', 'Free games'], ['/rewards', 'Rewards'], ['/blog', 'Blog']]],
  ['For brands', [['/brands', 'Grow your app'], ['/brands#services', 'Services'], ['/brands#how', 'How it works'], ['/brands#contact', 'Contact us']]],
  ['Company', [['/about', 'About OshAds'], ['/about#trust', 'How we review apps'], ['/login', 'Manager login']]],
]

/** Closes every public page: a dark band with rounded shoulders over slowly rippling threads, a last invitation, then the links. */
export function PublicFooter() {
  return (
    <footer className="ink relative isolate overflow-hidden rounded-t-[40px] sm:rounded-t-[56px]">
      <SilkLines className="pointer-events-none absolute inset-0 -z-10 size-full" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_40%_at_50%_100%,rgb(111_143_255/0.16),transparent_70%)]" aria-hidden />
      <Container className="pt-20 sm:pt-28">
        <div className="mb-20 flex flex-col gap-8 border-b border-line pb-16 md:flex-row md:items-end md:justify-between sm:mb-24">
          <p className="serif max-w-3xl text-[clamp(2rem,3.6vw,3.2rem)] text-fg">Find the app. <em className="italic text-accent-text">Skip the guesswork.</em></p>
          <Cta to="/explore" variant="light" size="lg" className="shrink-0">Explore apps</Cta>
        </div>
        <div className="grid gap-14 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <img src="/brand/oshads-logo-dark.png" alt="OshAds, driven by results" className="h-11 w-auto" />
            <p className="mt-7 max-w-sm text-[15px] leading-relaxed text-muted">
              We help people find apps worth installing, and help app brands reach the people looking for them.
            </p>
            <Cta to="/brands" variant="outline" className="mt-9">For app brands</Cta>
          </div>
          <div className="grid gap-10 sm:grid-cols-3">
            {COLUMNS.map(([title, links]) => (
              <div key={title}>
                <h3 className="kicker-muted">{title}</h3>
                <ul className="mt-6 space-y-3">
                  {links.map(([to, label]) => (
                    <li key={to}>
                      <Link to={to} className="inline-flex min-h-10 items-center text-[15px] text-fg/75 transition-colors duration-500 hover:text-accent sm:min-h-0">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Container>

      <div className="mt-24 sm:mt-32" />

      <div className="border-t border-line">
        <Container className="pb-8 pt-6">
          <p className="max-w-2xl text-xs leading-relaxed text-subtle">
            Some listings are paid campaigns. Every app is checked before it is listed, and ratings shown come from the public app stores.
          </p>
          <div className="mt-5 flex flex-col gap-3 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Oshads Media LLC, 16192 Coastal Highway, Lewes, Delaware 19958, USA</p>
            <p className="flex flex-wrap gap-x-5">
              <Link to="/about#privacy" className="inline-flex min-h-10 items-center hover:text-fg sm:min-h-0">Privacy</Link>
              <Link to="/about#terms" className="inline-flex min-h-10 items-center hover:text-fg sm:min-h-0">Terms</Link>
              <button type="button" onClick={openCookieSettings} className="inline-flex min-h-10 items-center hover:text-fg sm:min-h-0">Cookie settings</button>
              <Link to="/about#trust" className="inline-flex min-h-10 items-center hover:text-fg sm:min-h-0">Advertising disclosure</Link>
            </p>
          </div>
        </Container>
      </div>
    </footer>
  )
}
