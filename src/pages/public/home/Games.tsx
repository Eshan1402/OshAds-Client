import { Blocks, Brain, CircleDot, FlaskConical, Search, Wheat, Worm } from 'lucide-react'
import { lazy, Suspense, useState, type ReactNode } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cn } from '@/utils/cn'
import { track } from '@/lib/track'
import { Skeleton } from '@/components/ui/Feedback'
import { Accent, Heading, Panel, Section } from '@/components/site/Site'

// Each game is its own chunk: only the one being played is downloaded and running.
const GAMES: Array<{ id: string; name: string; blurb: string; icon: ReactNode; Comp: React.LazyExoticComponent<() => ReactNode> }> = [
  { id: 'farm', name: 'Farm Stand', blurb: 'Pick, sell and grow your farm', icon: <Wheat />, Comp: lazy(() => import('@/components/games/FarmStand')) },
  { id: 'memory', name: 'Memory Match', blurb: 'Pair the app logos', icon: <Brain />, Comp: lazy(() => import('@/components/games/MemoryMatch')) },
  { id: 'wordsearch', name: 'Word Search', blurb: 'Find the hidden words', icon: <Search />, Comp: lazy(() => import('@/components/games/WordSearch')) },
  { id: 'bubbles', name: 'Bubble Shooter', blurb: 'Match three to pop', icon: <CircleDot />, Comp: lazy(() => import('@/components/games/BubbleShooter')) },
  { id: 'snake', name: 'Snake', blurb: 'Eat, grow, don’t crash', icon: <Worm />, Comp: lazy(() => import('@/components/games/Snake')) },
  { id: 'colorsort', name: 'Color Sort', blurb: 'One colour per tube', icon: <FlaskConical />, Comp: lazy(() => import('@/components/games/ColorSort')) },
  { id: 'blocks', name: 'Block Puzzle', blurb: 'Fill rows, clear lines', icon: <Blocks />, Comp: lazy(() => import('@/components/games/BlockPuzzle')) },
]

export function GamesSection() {
  const [active, setActive] = useLocalStorage('osh:games:last', GAMES[0].id)
  const game = GAMES.find((g) => g.id === active) ?? GAMES[0]
  const [played, setPlayed] = useState(false) // nothing loads until the visitor picks or starts a game

  const start = (id: string) => {
    setActive(id)
    setPlayed(true)
    track('game_start', undefined, { label: id })
  }

  return (
    <Section id="games" tone="tint" labelledBy="games-title">
      <Heading id="games-title" eyebrow="Free games" title={<>Take a break, <Accent>play a quick game.</Accent></>} lead="Seven games, no download and no sign-up. Your best scores stay in this browser." />
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none lg:flex-col lg:gap-1 lg:overflow-visible" role="tablist" aria-label="Games">
          {GAMES.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={g.id === game.id}
              onClick={() => start(g.id)}
              className={cn(
                'flex shrink-0 items-center gap-3.5 rounded-2xl px-3.5 py-3 text-left transition-colors duration-200',
                g.id === game.id ? 'bg-surface shadow-[0_1px_2px_rgb(10_20_48/0.06),0_8px_20px_-14px_rgb(10_20_48/0.35)]' : 'hover:bg-surface/60',
              )}
            >
              <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl transition-colors [&>svg]:size-[18px]', g.id === game.id ? 'bg-accent text-white' : 'bg-surface text-muted ring-1 ring-line')}>{g.icon}</span>
              <span>
                <span className="block text-sm font-semibold text-fg">{g.name}</span>
                <span className="hidden text-xs text-subtle lg:block">{g.blurb}</span>
              </span>
            </button>
          ))}
        </div>

        <Panel>
          <div key={game.id} className="min-w-0 animate-fade-up touch-manipulation p-4 [-webkit-tap-highlight-color:transparent] sm:p-7" role="tabpanel" aria-label={game.name}>
            {played ? (
              <Suspense fallback={<Skeleton className="mx-auto h-[420px] max-w-[400px] rounded-2xl" />}>
                <game.Comp />
              </Suspense>
            ) : (
              <div className="grid min-h-[380px] place-items-center text-center">
                <div>
                  <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-accent text-white shadow-[0_14px_30px_-14px_rgb(27_63_208/0.9)] [&>svg]:size-7">{game.icon}</span>
                  <p className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-fg">{game.name}</p>
                  <p className="mt-1.5 text-sm text-muted">{game.blurb}</p>
                  <button type="button" onClick={() => start(game.id)} className="mt-7 inline-flex h-12 items-center rounded-full bg-fg px-7 text-sm font-semibold text-white transition hover:bg-fg/90 active:scale-[0.98]">
                    Play {game.name}
                  </button>
                </div>
              </div>
            )}
          </div>
        </Panel>
      </div>
    </Section>
  )
}
