import { ArrowUpRight, Search } from 'lucide-react'
import { useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { REWARD_COINS } from '@/data/apps'
import { useQuery } from '@/hooks/useQuery'
import { gsap, reduceMotion, SplitText, useGSAP } from '@/lib/scroll'
import { appsService } from '@/services/appsService'
import type { MobileApp } from '@/types'
import { Container } from '@/components/site/Site'
import { SilkRibbons } from '@/components/motion/SilkRibbons'

/**
 * Users' homepage hero. A centred serif headline over a slow dial of the real logos of apps that are live right now.
 * The words rise out of masks on load and the dial swings up into place; scrolling turns the dial while the copy lifts away.
 */
// True only for the first Hero after a server-rendered load: its text is already on screen, so hiding it to replay the intro would flash and delay LCP.
let serverPainted = typeof window !== 'undefined' && '__OSH_QUERIES__' in window

export function Hero() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const live = useQuery('apps:list:all', () => appsService.list()).data
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const skipIntro = serverPainted
      serverPainted = false
      if (reduceMotion()) return
      const scrub = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.hero-copy', { y: -90, opacity: 0, ease: 'none', scrollTrigger: scrub })
      if (skipIntro) return
      const split = SplitText.create('.hero-title', { type: 'words', mask: 'words' })
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from(split.words, { yPercent: 115, duration: 1.5, stagger: 0.07 })
        .from('.hero-fade', { y: 22, opacity: 0, duration: 1.2, stagger: 0.09 }, '-=1.1')
      return () => split.revert()
    },
    { scope: root },
  )
  // The dial mounts when the live apps arrive, so it animates on its own.
  useGSAP(
    () => {
      if (reduceMotion() || !root.current?.querySelector('.hero-dial')) return
      gsap.from('.hero-dial', { yPercent: 18, rotate: -24, opacity: 0, duration: 2.4, ease: 'expo.out' })
      gsap.to('.hero-turn', { rotate: 40, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
    },
    { scope: root, dependencies: [!!live?.length] },
  )

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative isolate -mt-[76px] flex min-h-[max(100svh,760px)] flex-col overflow-hidden pt-[76px]">
      <HeroBackdrop />
      <Dial apps={live} />
      <Container className="hero-copy flex flex-col items-center pt-14 text-center sm:pt-20">
        <p className="hero-fade kicker">The independent app guide</p>
        <h1 id="hero-title" className="hero-title serif mt-6 max-w-5xl text-[clamp(2.6rem,5.6vw,5.4rem)] text-fg">
          Discover apps. Play games.
          <br /> <em className="italic text-accent">Earn rewards.</em>
        </h1>
        <p className="hero-fade mt-7 max-w-[46ch] text-[clamp(1.05rem,1.3vw,1.2rem)] leading-relaxed text-muted">
          Apps explained in plain words with official store links, free games with no download, and {REWARD_COINS} Osh coins when you install an app marked with a reward.
        </p>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search')
          }}
          className="hero-fade mt-10 flex h-16 w-full max-w-xl items-center gap-3 rounded-full bg-surface pl-6 pr-2 shadow-[0_24px_50px_-30px_rgb(28_24_18/0.45)] ring-1 ring-line transition-shadow duration-500 focus-within:ring-2 focus-within:ring-accent"
        >
          <Search className="size-5 shrink-0 text-subtle" aria-hidden />
          <label htmlFor="hero-search" className="sr-only">Search apps</label>
          <input
            id="hero-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search apps, e.g. loans"
            className="h-full min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-subtle"
          />
          <button type="submit" className="group inline-flex h-12 shrink-0 items-center gap-3 rounded-full bg-fg pl-5 pr-1.5 text-sm font-medium text-bg transition-colors duration-500 hover:bg-accent">
            Search
            <span className="grid size-9 place-items-center rounded-full bg-bg text-fg transition-transform duration-700 group-hover:rotate-45"><ArrowUpRight className="size-4" aria-hidden /></span>
          </button>
        </form>
      </Container>
      <ul className="hero-fade relative mt-auto flex flex-wrap justify-center gap-x-8 gap-y-2 px-5 pb-8 pt-10 text-[13px] text-muted" aria-label="Our promises">
        {['Every app checked by our team', 'Official stores only', 'No account needed'].map((p) => (
          <li key={p} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-accent" aria-hidden />{p}</li>
        ))}
      </ul>
    </section>
  )
}

/** The backdrop: live app logos set around a wide wheel whose top edge rises behind the lower half of the hero. */
function Dial({ apps }: { apps?: MobileApp[] }) {
  const logos = (apps ?? []).filter((a) => a.iconImage)
  if (!logos.length) return null
  const N = 30 // icons round the full wheel; only the top third shows. More live apps, more distinct logos.
  const tiles = Array.from({ length: N }, (_, i) => logos[i % logos.length])
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[73%] -z-10 sm:top-[60%] [--dial:1000px] lg:[--dial:1600px]" aria-hidden>
      <div className="hero-dial absolute left-1/2 top-0 -ml-[calc(var(--dial)/2)] size-[var(--dial)]">
        {/* the track the logos ride on, and rings that breathe out from it */}
        <div className="absolute inset-0 scale-[0.88] rounded-full border border-fg/[0.07]" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="absolute inset-0 rounded-full border border-accent/25 opacity-0 animate-[ring-out_12s_cubic-bezier(0.2,0.6,0.3,1)_infinite]" style={{ animationDelay: `${i * 4}s` }} />
        ))}
        <div className="hero-turn size-full">
          <div className="relative size-full animate-orbit [animation-duration:240s]">
            {tiles.map((a, i) => (
              <img
                key={i}
                src={a.iconImage}
                alt={a.name}
                width={88}
                height={88}
                loading="lazy"
                className="absolute left-1/2 top-1/2 -ml-8 -mt-8 size-16 rounded-[22%] bg-white object-cover shadow-[0_18px_30px_-18px_rgb(28_24_18/0.55)] ring-1 ring-black/5 lg:-ml-11 lg:-mt-11 lg:size-22"
                style={{ transform: `rotate(${(360 / N) * i}deg) translateY(calc(var(--dial) * -0.44))` } as CSSProperties}
              />
            ))}
          </div>
        </div>
      </div>
      {/* fade the wheel into the paper so the promises row stays readable */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,transparent_40%,var(--bg)_92%)]" />
    </div>
  )
}

/** Silk ribbons turning slowly across warm paper, with a blue and a gold glow and a soft dusk vignette at the edges. */
export function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-20 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_38%,transparent_40%,rgb(21_19_15/0.14)_100%)]" />
      <div className="absolute -left-[10%] -top-[25%] size-[55vw] max-w-[860px] rounded-full bg-[radial-gradient(circle,rgb(27_63_208/0.14),transparent_65%)] blur-2xl" />
      <div className="absolute -right-[12%] top-[10%] size-[48vw] max-w-[760px] rounded-full bg-[radial-gradient(circle,rgb(214_170_96/0.18),transparent_65%)] blur-2xl" />
      <SilkRibbons className="absolute inset-0 size-full" />
    </div>
  )
}
