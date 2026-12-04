import { BadgeCheck, Check, Globe, Lock, Smartphone, Timer, UserX } from 'lucide-react'
import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { gsap, reduceMotion, ScrollTrigger, SplitText, useGSAP } from '@/lib/scroll'
import { cn } from '@/utils/cn'
import { LogoMark } from '@/components/ui/Logo'
import { Container } from '@/components/site/Site'

const CHECKS = ['Quality and stability', 'Privacy practices', 'Honest marketing', 'Official store link']

/**
 * Why OshAds: the promise on the left, and on the right a bento of four proofs, each a small live demo that plays
 * once as the section arrives: a checklist ticking itself off, a one-minute ring, a sign-up switch turning off,
 * and the route from OshAds straight to the official stores. A soft spotlight follows the pointer across the cards.
 */
export function Why() {
  const root = useRef<HTMLElement>(null)
  const [on, setOn] = useState(false)
  useGSAP(
    () => {
      if (reduceMotion()) return setOn(true)
      ScrollTrigger.create({ trigger: '.why-grid', start: 'top 75%', once: true, onEnter: () => setOn(true) })
      const split = SplitText.create('.why-title', { type: 'words', mask: 'words' })
      gsap.from(split.words, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.035, scrollTrigger: { trigger: '.why-title', start: 'top 80%', once: true } })
      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="why-title" className="relative">
      <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-14 lg:py-24">
        <div className="lg:col-span-5">
          <p className="kicker mb-6">Why OshAds</p>
          <h2 id="why-title" className="why-title serif text-[clamp(2rem,3.4vw,3.2rem)] text-fg">
            App stores show you everything. We show you <em className="italic text-accent">what an app actually does.</em>
          </h2>
          <p className="mt-6 max-w-[42ch] text-[16px] leading-relaxed text-muted">
            Every listing is checked by a person, written in plain words, and sends you only to the official store. Free, with no account.
          </p>
          <dl className="mt-10 grid max-w-md grid-cols-3 divide-x divide-line border-y border-line">
            {[['4', 'checks per app'], ['1 min', 'read per app'], ['0', 'sign-ups']].map(([n, l]) => (
              <div key={l} className="px-4 py-4 first:pl-0">
                <dt className="sr-only">{l}</dt>
                <dd className="serif text-[28px] leading-none text-fg">{n}</dd>
                <dd className="mt-2 text-xs text-subtle">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 6-column bento: checked spans two rows on the left, minute and free stack on the right, official runs full width. */}
        <ul className="why-grid grid grid-flow-dense gap-3 sm:grid-cols-6 lg:col-span-7">
          <Card className="sm:col-span-3 sm:row-span-2" icon={<BadgeCheck />} title="Every app checked" body="A person reviews it before it is listed.">
            <ol className="mt-6 space-y-2.5">
              {CHECKS.map((c, i) => (
                <li key={c} className="flex items-center gap-3 text-[14px] text-fg">
                  <span
                    className={cn('grid size-6 shrink-0 place-items-center rounded-full ring-1 transition-[background-color,box-shadow,color] duration-500', on ? 'bg-accent text-white ring-accent' : 'text-transparent ring-line-strong')}
                    style={{ transitionDelay: `${300 + i * 260}ms` }}
                  >
                    <Check className={cn('size-3.5 transition-transform duration-500 ease-[var(--ease-out-expo)]', on ? 'scale-100' : 'scale-0')} style={{ transitionDelay: `${380 + i * 260}ms` }} strokeWidth={3} aria-hidden />
                  </span>
                  <span className={cn('transition-opacity duration-500', on ? 'opacity-100' : 'opacity-50')} style={{ transitionDelay: `${300 + i * 260}ms` }}>{c}</span>
                </li>
              ))}
            </ol>
            <p className={cn('mt-6 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent transition-[opacity,transform] duration-700', on ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')} style={{ transitionDelay: '1500ms' }}>
              <span className="size-1.5 rounded-full bg-accent" aria-hidden /> Approved for listing
            </p>
          </Card>

          <Card className="sm:col-span-3" icon={<Timer />} title="Decide in a minute" body="What it does, in plain words.">
            <MinuteRing on={on} />
          </Card>

          <Card className="sm:col-span-3" icon={<UserX />} title="Free, no account" body="Preferences stay on your device.">
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-bg px-4 py-3 ring-1 ring-line">
              <span className="text-[13px] text-muted">Sign-up required</span>
              <span className={cn('relative h-6 w-11 rounded-full transition-colors duration-500', on ? 'bg-surface-2' : 'bg-accent')} style={{ transitionDelay: '700ms' }} aria-hidden>
                <span className={cn('absolute top-1 size-4 rounded-full bg-white shadow transition-[left] duration-500 ease-[var(--ease-out-expo)]', on ? 'left-1' : 'left-6')} style={{ transitionDelay: '700ms' }} />
              </span>
            </div>
          </Card>

          <Card className="sm:col-span-6" icon={<Lock />} title="Official sources only" body="We never host files or ask for passwords.">
            <Route on={on} />
          </Card>
        </ul>
      </Container>
    </section>
  )
}

/** A bento card with a pointer-following spotlight. */
function Card({ className, icon, title, body, children }: { className?: string; icon: ReactNode; title: string; body: string; children: ReactNode }) {
  const move = (e: PointerEvent<HTMLLIElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  return (
    <li
      onPointerMove={move}
      className={cn('group relative isolate flex flex-col overflow-hidden rounded-[24px] bg-surface p-6 ring-1 ring-line transition-[box-shadow,transform] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-30px_rgb(28_24_18/0.4)]', className)}
    >
      <span className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(280px_circle_at_var(--x,50%)_var(--y,50%),rgb(27_63_208/0.09),transparent_70%)]" aria-hidden />
      <span className="flex items-start justify-between gap-4">
        <span>
          <span className="serif block text-[22px] text-fg">{title}</span>
          <span className="mt-1 block text-[14px] leading-relaxed text-muted">{body}</span>
        </span>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition-transform duration-500 group-hover:rotate-[-8deg] [&>svg]:size-[18px]" aria-hidden>{icon}</span>
      </span>
      {children}
    </li>
  )
}

/** A ring that sweeps once round to one minute. */
function MinuteRing({ on }: { on: boolean }) {
  const C = 2 * Math.PI * 26
  return (
    <div className="mt-5 flex items-center gap-4">
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" strokeWidth="5" />
        <circle cx="32" cy="32" r="26" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={on ? 0 : C} style={{ transition: 'stroke-dashoffset 1.8s cubic-bezier(0.65,0,0.35,1) 0.4s' }} />
      </svg>
      <span>
        <span className="serif block text-[30px] leading-none text-fg">1 min</span>
        <span className="mt-1.5 block text-xs text-subtle">to read a listing</span>
      </span>
    </div>
  )
}

/** OshAds to the official stores: a dashed route draws out, then each destination lights up. */
function Route({ on }: { on: boolean }) {
  const stops: Array<[ReactNode, string]> = [[<Smartphone key="a" />, 'App Store'], [<Smartphone key="g" />, 'Google Play'], [<Globe key="w" />, 'Official website']]
  return (
    <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
      <span className="flex shrink-0 items-center gap-2 rounded-full bg-fg py-1.5 pl-1.5 pr-4 text-[13px] font-medium text-bg">
        <span className="grid size-7 place-items-center rounded-full bg-bg"><LogoMark className="size-5" /></span>
        OshAds
      </span>
      <svg className="hidden h-3 flex-1 sm:block" preserveAspectRatio="none" viewBox="0 0 100 4" aria-hidden>
        <line x1="0" y1="2" x2="100" y2="2" stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1="2" x2="100" y2="2" stroke="var(--accent)" strokeWidth="1.5" pathLength={1} strokeDasharray="1" strokeDashoffset={on ? 0 : 1} vectorEffect="non-scaling-stroke" style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.65,0,0.35,1) 0.5s' }} />
      </svg>
      <span className="flex flex-wrap gap-2">
        {stops.map(([icon, name], i) => (
          <span
            key={name}
            className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] ring-1 transition-[background-color,color,box-shadow] duration-500 [&>svg]:size-3.5', on ? 'bg-accent-soft text-accent ring-accent/30' : 'text-muted ring-line')}
            style={{ transitionDelay: `${1500 + i * 180}ms` }}
          >
            {icon}
            {name}
          </span>
        ))}
      </span>
    </div>
  )
}
