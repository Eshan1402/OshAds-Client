import { RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import type { Dir } from '@/lib/games'
import { cn } from '@/utils/cn'

/**
 * The visitor's best result for a game, kept in this browser (no login, like the coin wallet).
 * `lower` is for times and move counts, where smaller is better.
 */
export function useBest(game: string, better: 'higher' | 'lower' = 'higher') {
  const [best, setBest] = useLocalStorage<number | null>(`osh:games:${game}:best`, null)
  const record = useCallback(
    (value: number) => setBest((prev) => (prev === null || (better === 'higher' ? value > prev : value < prev) ? value : prev)),
    [setBest, better],
  )
  return [best, record] as const
}

/**
 * The bar above every board: the counts in serif, a status line, and New game. When the game ends it plays the
 * finishing sound once, and a win throws a short burst of confetti over the board.
 */
export function ScoreBar({ items, onNew, status, outcome }: { items: Array<{ label: string; value: ReactNode }>; onNew: () => void; status?: ReactNode; outcome?: 'won' | 'lost' }) {
  const [burst, setBurst] = useState(0)
  useEffect(() => {
    if (!outcome) return
    feedback(outcome === 'won' ? 'win' : 'fail')
    if (outcome === 'won') setBurst((n) => n + 1)
  }, [outcome])
  return (
    <div className="relative mb-5 flex flex-wrap items-end gap-x-6 gap-y-3">
      {burst > 0 && <Confetti key={burst} />}
      {items.map((it) => (
        <div key={it.label} className="min-w-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">{it.label}</p>
          {/* Counts pop when they change; running clocks don't, or they'd pulse every second. */}
          <p key={it.label === 'Time' ? undefined : String(it.value)} className={cn('num serif origin-left text-[30px] leading-none text-fg', it.label !== 'Time' && 'animate-tick')} aria-live="polite">
            {it.value}
          </p>
        </div>
      ))}
      <div className="ml-auto flex items-center gap-3">
        {status && (
          <p className={cn('rounded-full px-3 py-1.5 text-sm font-medium', outcome === 'won' ? 'bg-accent text-white' : outcome === 'lost' ? 'bg-fg text-bg' : 'bg-surface-2 text-fg')} role="status">
            {status}
          </p>
        )}
        <button type="button" onClick={() => (feedback('tick'), onNew())} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 text-sm font-medium text-fg ring-1 ring-line transition hover:bg-fg hover:text-bg active:scale-[0.97]">
          <RotateCcw className="size-3.5" aria-hidden /> New game
        </button>
      </div>
    </div>
  )
}

/** A one-off shower of paper squares from the top of the board. Decorative. */
function Confetti() {
  const bits = useRef(
    Array.from({ length: 42 }, (_, i) => ({
      left: `${(i * 37) % 100}%`,
      color: PIECE_COLORS[i % PIECE_COLORS.length],
      style: { '--dx': `${((i * 53) % 120) - 60}px`, '--r': `${(i * 97) % 720}deg`, animationDelay: `${(i % 7) * 40}ms` } as CSSProperties,
    })),
  ).current
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} className="absolute top-0 h-2.5 w-1.5 rounded-[1px] animate-[confetti-fall_1.5s_cubic-bezier(0.2,0.7,0.4,1)_forwards]" style={{ left: b.left, background: b.color, ...b.style }} />
      ))}
    </div>
  )
}

export const ARROWS: Record<string, Dir> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' }

/** Swipe on touch screens: calls back with the direction of a short drag. */
export function useSwipe(onDir: (d: Dir) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onPointerDown: (e: PointerEvent) => (start.current = { x: e.clientX, y: e.clientY }),
    onPointerUp: (e: PointerEvent) => {
      const s = start.current
      start.current = null
      if (!s) return
      const dx = e.clientX - s.x
      const dy = e.clientY - s.y
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
      onDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
    },
  }
}

/** Colours for game pieces, picked to stay distinct for most colour-blind visitors too. */
export const PIECE_COLORS = ['#2F5BFF', '#F59E0B', '#16A34A', '#DC2626', '#7C3AED', '#0891B2', '#DB2777']

export type Feel = 'tick' | 'good' | 'great' | 'win' | 'fail'

export const MUTE_KEY = 'osh:games:muted'
const isMuted = () => localStorage.getItem(MUTE_KEY) === 'true'

// Short synthesised notes (frequency Hz, start s, length s): no audio files to download.
const NOTES: Record<Feel, Array<[number, number, number]>> = {
  tick: [[1200, 0, 0.035]],
  good: [[660, 0, 0.08], [990, 0.06, 0.12]],
  great: [[523, 0, 0.09], [659, 0.07, 0.09], [784, 0.14, 0.18]],
  win: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1047, 0.3, 0.42]],
  fail: [[392, 0, 0.16], [294, 0.15, 0.36]],
}
const VIBE: Record<Feel, number | number[]> = { tick: 6, good: 15, great: 35, win: [30, 40, 70], fail: 60 }
let audio: AudioContext | null = null

/** A soft synthesised sound for a game moment. Respects the mute switch; fails silently where audio is blocked. */
export function sfx(kind: Feel) {
  if (isMuted()) return
  try {
    audio ??= new AudioContext()
    const t0 = audio.currentTime
    for (const [freq, at, len] of NOTES[kind]) {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.type = kind === 'tick' ? 'square' : 'triangle'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, t0 + at)
      gain.gain.exponentialRampToValueAtTime(kind === 'tick' ? 0.03 : 0.12, t0 + at + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len)
      osc.connect(gain).connect(audio.destination)
      osc.start(t0 + at)
      osc.stop(t0 + at + len + 0.02)
    }
  } catch {
    // no audio here; the game plays on
  }
}

/** Sound plus a short vibration on phones that support it (Android). */
export function feedback(kind: Feel) {
  navigator.vibrate?.(VIBE[kind])
  sfx(kind)
}
