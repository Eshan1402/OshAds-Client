import { ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { REWARD_COINS, REWARD_DISCLOSURE } from '@/data/apps'
import { categoryBySlug } from '@/data/categories'
import { useQuery } from '@/hooks/useQuery'
import { gsap, reduceMotion, ScrollTrigger, useGSAP } from '@/lib/scroll'
import { appsService } from '@/services/appsService'
import { cn } from '@/utils/cn'
import { AppIcon } from '@/components/ui/AppIcon'
import { ArrowLink, Container, Cta, Heading, Section } from '@/components/site/Site'

const useLiveApps = () => useQuery('apps:list:all', () => appsService.list()).data

/**
 * The live apps as a printed index. Each name is a large serif line; the row crossing the middle of the screen is
 * "in focus": its logo slides in beside the name and a rule draws beneath it, while a preview card held beside the
 * list (wide screens) turns to that app. Nothing pins or pans; the page simply reads down.
 */
export function LiveIndex() {
  const apps = useLiveApps()
  const list = apps?.slice(0, 6) ?? []
  const [focus, setFocus] = useState(0)
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      if (!list.length) return
      gsap.utils.toArray<HTMLElement>('.index-row').forEach((row, i) => {
        ScrollTrigger.create({ trigger: row, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => self.isActive && setFocus(i) })
      })
    },
    { scope: root, dependencies: [list.length] },
  )
  if (!list.length) return null
  const app = list[Math.min(focus, list.length - 1)]
  return (
    <section ref={root} aria-labelledby="index-title" className="relative">
      <Container className="py-16 sm:py-20 lg:py-24">
        <Heading
          id="index-title"
          eyebrow="Live right now"
          title={<>Apps worth <em className="italic text-accent">a closer look.</em></>}
          lead="Each one checked by our team, summarised in plain words and linked to its official store."
          action={<ArrowLink to="/explore">Explore all {apps!.length} apps</ArrowLink>}
        />
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-20">
          <ol className="border-t border-line">
            {list.map((a, i) => {
              const on = i === focus
              return (
                <li key={a.id} className="index-row border-b border-line">
                  <Link to={`/app/${a.slug}`} onMouseEnter={() => setFocus(i)} onFocus={() => setFocus(i)} className="group relative flex items-center gap-5 py-3.5 sm:gap-8 sm:py-4">
                    <span className="num w-8 shrink-0 text-xs font-medium text-subtle">{String(i + 1).padStart(2, '0')}</span>
                    {/* the logo opens a space for itself beside the name when the row comes into focus */}
                    <span className={cn('grid shrink-0 place-items-center overflow-hidden transition-[width,opacity,transform] duration-700 ease-[var(--ease-out-expo)]', on ? 'w-12 scale-100 opacity-100' : 'w-0 scale-50 opacity-0')} aria-hidden>
                      <AppIcon app={a} size="sm" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="serif block truncate text-[clamp(1.5rem,2.4vw,2.1rem)] text-fg">{a.name}</span>
                    </span>
                    <span className="kicker-muted hidden shrink-0 sm:block">{categoryBySlug[a.category]?.name}</span>
                    <span className={cn('grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-700', on ? 'rotate-45 bg-accent text-white' : 'bg-surface text-fg ring-1 ring-line')} aria-hidden>
                      <ArrowUpRight className="size-4" />
                    </span>
                    <span className={cn('absolute inset-x-0 -bottom-px h-px origin-left bg-accent transition-transform duration-1000 ease-[var(--ease-out-expo)]', on ? 'scale-x-100' : 'scale-x-0')} aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ol>

          {/* The preview card, held beside the list while it scrolls past. */}
          <aside className="hidden lg:block" aria-live="polite">
            <div className="sticky top-28">
              <div className="relative overflow-hidden rounded-[28px] bg-surface p-7 ring-1 ring-line">
                <div className="pointer-events-none absolute -right-28 -top-28 size-80 rounded-full bg-[conic-gradient(from_0deg,rgb(27_63_208/0.22),rgb(214_170_96/0.22),rgb(150_120_220/0.2),rgb(27_63_208/0.22))] blur-2xl animate-orbit [animation-duration:18s]" aria-hidden />
                <div key={app.id} className="relative">
                  <div className="animate-[settle_0.9s_var(--ease-out-expo)_both]">
                    <AppIcon app={app} size="xl" />
                  </div>
                  <p className="kicker-muted mt-6 animate-fade-up [animation-delay:80ms]">{categoryBySlug[app.category]?.name}</p>
                  <p className="serif mt-2 text-[32px] text-fg animate-fade-up [animation-delay:140ms]">{app.name}</p>
                  <p className="mt-4 line-clamp-3 text-[15px] leading-relaxed text-muted animate-fade-up [animation-delay:200ms]">{app.tagline}</p>
                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-5 animate-fade-up [animation-delay:260ms]">
                    <span className="text-[13px] font-medium text-accent">{app.reward ? `${app.reward} on install` : 'Official store link'}{app.reward && <span className="mt-0.5 block text-[11px] font-normal text-subtle">{REWARD_DISCLOSURE}</span>}</span>
                    <Cta to={`/app/${app.slug}`} variant="outline">View app</Cta>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-center text-xs text-subtle">{focus + 1} of {list.length} · scroll or hover the list</p>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  )
}

const STEPS = [
  ['Search or browse', 'Look up an app by name, or browse a category. Every listing says what the app does in plain words.'],
  ['Check before you install', 'See the developer, what the app asks for, and our notes, then decide. No account, no pressure.'],
  ['Install from the official store', 'We send you to the app’s own store page or website, never a copy. Reward apps add Osh coins to your wallet.'],
]
const STEP_TONES = ['bg-surface ring-1 ring-line', 'bg-surface-2', 'ink']

/** How it works: three cards side by side, so the whole idea reads on one screen. */
export function StepsStack() {
  return (
    <Section labelledBy="how-title">
      <Heading id="how-title" eyebrow="How it works" title={<>Three steps, <em className="italic text-accent">no surprises.</em></>} lead={<>OshAds is free for you. App makers pay us for listings and installs. Every listing is checked against our <Link to="/how-we-review" className="font-medium text-accent-text underline underline-offset-2">4 checks</Link> first.</>} />
      <ol className="grid gap-4 lg:grid-cols-3">
        {STEPS.map(([title, body], i) => (
          <li key={title} data-reveal style={{ transitionDelay: `${i * 90}ms` }} className={cn('flex flex-col gap-8 rounded-[28px] p-7 sm:p-8', STEP_TONES[i])}>
            <span className="serif text-[clamp(2.6rem,4vw,3.4rem)] leading-none text-accent-text">0{i + 1}</span>
            <span className="flex flex-col">
              <span className="serif block text-[clamp(1.35rem,1.9vw,1.7rem)] text-fg">{title}</span>
              <span className="mt-3 block text-[15px] leading-relaxed text-muted">{body}</span>
            </span>
          </li>
        ))}
      </ol>
    </Section>
  )
}

/** Rewards, said plainly: a short note on the coins beside the apps that pay them right now. */
export function RewardsScene() {
  const apps = useLiveApps()
  const rewards = apps?.filter((a) => a.reward) ?? []
  return (
    <section id="perks" aria-labelledby="rewards-title" className="scroll-mt-24">
      <Container className="grid gap-12 border-t border-line py-16 sm:py-20 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <div data-reveal className="flex flex-col items-start gap-6">
          <p className="kicker">Osh rewards</p>
          <h2 id="rewards-title" className="serif text-[clamp(1.9rem,3vw,2.8rem)] text-fg">
            Install the apps you want. <em className="italic text-accent">Get coins for it.</em>
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-muted">
            Apps marked with a reward add {REWARD_COINS} Osh coins to your wallet once the install is confirmed. No account needed; the wallet lives in this browser. {REWARD_DISCLOSURE}
          </p>
          <ArrowLink to="/rewards">Open your wallet</ArrowLink>
        </div>
        {rewards.length > 0 && (
          <ul data-reveal className="divide-y divide-line self-end border-y border-line">
            {rewards.slice(0, 4).map((a) => (
              <li key={a.id}>
                <Link to={`/app/${a.slug}`} className="group flex items-center gap-4 py-4">
                  <AppIcon app={a} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-fg">{a.name}</span>
                  <span className="num text-xs font-medium text-accent">+{REWARD_COINS} coins</span>
                  <ArrowUpRight className="size-4 text-subtle transition-transform duration-500 group-hover:rotate-45 group-hover:text-fg" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}

/** The hand-off to brands: one large statement with real app logos set into the line, and one action. */
export function BrandsFinale() {
  const apps = useLiveApps()
  const logos = (apps ?? []).filter((a) => a.iconImage).slice(0, 3)
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      if (reduceMotion()) return
      gsap.fromTo('.finale-glow', { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center center', scrub: true } })
    },
    { scope: root },
  )
  return (
    <section ref={root} aria-labelledby="finale-title" className="relative isolate overflow-hidden">
      <div className="finale-glow pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(27_63_208/0.14),transparent_62%)]" aria-hidden />
      <Container className="flex flex-col items-center gap-9 py-20 text-center sm:py-28 lg:py-32">
        <p className="kicker">For app brands</p>
        <h2 id="finale-title" data-reveal className="serif max-w-5xl text-[clamp(2.4rem,4.6vw,4.6rem)] text-fg">
          Put your app
          {logos.length > 0 && (
            <span className="mx-[0.2em] inline-flex h-[0.8em] items-center rounded-full bg-surface px-[0.12em] align-middle ring-1 ring-line" aria-hidden>
              {logos.map((a, i) => <img key={a.id} src={a.iconImage} alt="" width={64} height={64} className={cn('size-[0.6em] rounded-[22%] bg-white object-cover ring-2 ring-surface', i > 0 && '-ml-[0.16em]')} />)}
            </span>
          )}{' '}
          in front of people <em className="italic text-accent">already looking.</em>
        </h2>
        <div data-reveal className="flex flex-wrap justify-center gap-3">
          <Cta to="/brands" size="lg">Grow your app</Cta>
          <Cta to="/brands#contact" variant="outline" size="lg">Talk to us</Cta>
        </div>
      </Container>
    </section>
  )
}
