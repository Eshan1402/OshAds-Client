import { Blocks, Brain, CircleDot, FlaskConical, Maximize2, Minimize2, Play, Search, Volume2, VolumeX, Wheat, Worm } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useHydrated } from '@/hooks/useHydrated'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cn } from '@/utils/cn'
import { track } from '@/lib/track'
import { Skeleton } from '@/components/ui/Feedback'
import { Container } from '@/components/site/Site'
import { feedback, MUTE_KEY } from '@/components/games/shared'
import { games, type GameInfo } from '@/data/games'

type Game = GameInfo & {
  best?: string // key its best score is saved under (see useBest)
  unit?: string
  icon: ReactNode
  tint: [string, string]
  Comp: React.LazyExoticComponent<() => ReactNode>
}

// Each game is its own chunk: only the one being played is downloaded and running.
const EXTRA: Record<string, Omit<Game, keyof GameInfo>> = {
  farm: { icon: <Wheat />, tint: ['#F59E0B', '#B45309'], Comp: lazy(() => import('@/components/games/FarmStand')) },
  memory: { best: 'memory', unit: 'moves', icon: <Brain />, tint: ['#6C63F0', '#3B2FC9'], Comp: lazy(() => import('@/components/games/MemoryMatch')) },
  wordsearch: { best: 'wordsearch', unit: 's', icon: <Search />, tint: ['#0EA5A4', '#0F766E'], Comp: lazy(() => import('@/components/games/WordSearch')) },
  bubbles: { best: 'bubbles', icon: <CircleDot />, tint: ['#EC4899', '#BE185D'], Comp: lazy(() => import('@/components/games/BubbleShooter')) },
  snake: { best: 'snake', icon: <Worm />, tint: ['#22C55E', '#15803D'], Comp: lazy(() => import('@/components/games/Snake')) },
  colorsort: { best: 'colorsort', unit: 'moves', icon: <FlaskConical />, tint: ['#3B82F6', '#1D4ED8'], Comp: lazy(() => import('@/components/games/ColorSort')) },
  blocks: { best: 'blockpuzzle', icon: <Blocks />, tint: ['#F97316', '#C2410C'], Comp: lazy(() => import('@/components/games/BlockPuzzle')) },
}
const GAMES: Game[] = games.map((g) => ({ ...g, ...EXTRA[g.id] }))

const bestOf = (g: Game) => {
  if (!g.best) return null
  try {
    const v = JSON.parse(localStorage.getItem(`osh:games:${g.best}:best`) ?? 'null') as number | null
    return v === null ? null : `${v}${g.unit ? ` ${g.unit}` : ''}`
  } catch {
    return null
  }
}

/**
 * The arcade: a dark console with the seven games as covers, and a light screen where the chosen one plays.
 * Nothing loads until a game is started; sound can be muted and the screen can go full screen.
 */
export function GamesSection({ initial, onPick, as: Title = 'h2', title }: { initial?: string; onPick?: (id: string) => void; as?: 'h1' | 'h2'; title?: string }) {
  const [saved, setActive] = useLocalStorage('osh:games:last', GAMES[0].id)
  const active = initial ?? saved
  const game = GAMES.find((g) => g.id === active) ?? GAMES[0]
  const [played, setPlayed] = useState(false)
  const [muted, setMuted] = useLocalStorage(MUTE_KEY, false)
  const [full, setFull] = useState(false)
  const [, rerender] = useState(0) // best scores are read on render; refresh them when a game ends
  const screen = useRef<HTMLDivElement>(null)
  const hydrated = useHydrated() // best scores and full screen exist only in the browser

  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === screen.current)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const start = (id: string) => {
    setActive(id)
    onPick?.(id)
    setPlayed(true)
    rerender((n) => n + 1)
    feedback('tick')
    track('game_start', undefined, { label: id })
  }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : screen.current?.requestFullscreen?.())?.catch(() => {})

  return (
    <section id="games" aria-labelledby="games-title" className="scroll-mt-24 px-3 py-6 sm:px-5">
      <div className="ink relative isolate overflow-hidden rounded-[36px] sm:rounded-[48px]">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
          <div className="absolute -left-32 -top-40 size-[640px] rounded-full bg-[radial-gradient(circle,rgb(111_143_255/0.22),transparent_62%)]" />
          <div className="absolute -bottom-48 -right-24 size-[560px] rounded-full" style={{ background: `radial-gradient(circle, ${game.tint[0]}33, transparent 62%)`, transition: 'background 1s' }} />
        </div>
        <Container className="py-8 sm:py-10">
          <div data-reveal className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="kicker mb-4">Free games</p>
              <Title id="games-title" className="serif text-[clamp(2rem,3.6vw,3.3rem)] text-fg">
                {title ?? (Title === 'h1' ? <>Free online games, <em className="italic text-accent-text">no download.</em></> : <>Take a break, <em className="italic text-accent-text">play a quick game.</em></>)}
              </Title>
            </div>
            <p className="max-w-[36ch] text-[15px] leading-relaxed text-muted">Seven games, no download and no sign-up. Your best scores stay in this browser.</p>
          </div>

          {/* The covers */}
          <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 scrollbar-none sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0" role="tablist" aria-label="Games">
            {GAMES.map((g) => {
              const on = g.id === game.id
              const best = hydrated ? bestOf(g) : null
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => start(g.id)}
                  className={cn(
                    'group relative flex w-36 shrink-0 snap-start flex-col overflow-hidden rounded-[20px] p-3.5 text-left transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-expo)] lg:w-auto',
                    on ? '-translate-y-1.5 shadow-[0_24px_40px_-20px_rgb(0_0_0/0.8)] ring-2 ring-white/80' : 'ring-1 ring-white/10 hover:-translate-y-1',
                  )}
                  style={{ background: `linear-gradient(150deg, ${g.tint[0]}, ${g.tint[1]})` }}
                >
                  <span className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-white/15 transition-transform duration-700 group-hover:scale-125" aria-hidden />
                  <span className="relative grid size-9 place-items-center rounded-xl bg-white/20 text-white backdrop-blur-sm transition-transform duration-500 group-hover:rotate-[-8deg] [&>svg]:size-5">{g.icon}</span>
                  <span className="relative mt-4 block text-[14px] font-semibold leading-tight text-white">{g.name}</span>
                  <span className="relative mt-1 block text-xs text-white/80">{best ? `Best: ${best}` : g.blurb}</span>
                </button>
              )
            })}
          </div>

          {/* The screen */}
          <div ref={screen} className={cn('paper mt-4 overflow-hidden rounded-[30px] ring-1 ring-white/10', full && 'overflow-auto rounded-none')}>
            <div className="flex items-center gap-3 border-b border-line px-5 py-2.5 sm:px-7">
              <span className="grid size-9 place-items-center rounded-xl text-white [&>svg]:size-4" style={{ background: `linear-gradient(150deg, ${game.tint[0]}, ${game.tint[1]})` }}>{game.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold text-fg">{game.name}</span>
                <span className="hidden truncate text-xs text-subtle sm:block">{game.how}</span>
              </span>
              <button type="button" onClick={() => setMuted(!muted)} className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg" aria-label={muted ? 'Turn sound on' : 'Turn sound off'} aria-pressed={!muted}>
                {muted ? <VolumeX className="size-[18px]" /> : <Volume2 className="size-[18px]" />}
              </button>
              {hydrated && document.fullscreenEnabled && (
                <button type="button" onClick={toggleFull} className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg" aria-label={full ? 'Exit full screen' : 'Full screen'}>
                  {full ? <Minimize2 className="size-[18px]" /> : <Maximize2 className="size-[18px]" />}
                </button>
              )}
            </div>
            <div key={game.id} className="min-w-0 animate-fade-up touch-manipulation p-4 [-webkit-tap-highlight-color:transparent] sm:p-6" role="tabpanel" aria-label={game.name} onPointerUp={() => rerender((n) => n + 1)}>
              {played ? (
                <Suspense fallback={<Skeleton className="mx-auto h-[420px] max-w-[400px] rounded-2xl" />}>
                  <game.Comp />
                </Suspense>
              ) : (
                <div className="grid min-h-[270px] place-items-center text-center">
                  <div className="flex flex-col items-center">
                    <span className="relative grid size-20 place-items-center rounded-[24px] text-white shadow-[0_24px_40px_-18px_rgb(0_0_0/0.5)] [&>svg]:size-10" style={{ background: `linear-gradient(150deg, ${game.tint[0]}, ${game.tint[1]})` }}>
                      <span className="absolute inset-0 animate-[ring-out_3s_ease-out_infinite] rounded-[28px] ring-2" style={{ color: game.tint[0] }} aria-hidden />
                      {game.icon}
                    </span>
                    <p className="serif mt-5 text-[clamp(1.8rem,3vw,2.4rem)] text-fg">{game.name}</p>
                    <p className="mt-2 max-w-[40ch] text-[15px] text-muted">{game.how}</p>
                    <button type="button" onClick={() => start(game.id)} className="group mt-6 inline-flex h-14 items-center gap-3 rounded-full bg-fg pl-7 pr-2 text-[15px] font-medium text-bg transition-colors duration-500 hover:bg-accent active:scale-[0.97]">
                      Play now
                      <span className="grid size-10 place-items-center rounded-full bg-bg text-fg transition-transform duration-500 group-hover:scale-110"><Play className="size-4 fill-current" aria-hidden /></span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Container>
      </div>
    </section>
  )
}
