import { useEffect, useRef } from 'react'
import { reduceMotion } from '@/lib/scroll'

type Ribbon = { rgb: string; base: number; slope: number; amp: number; thick: number; alpha: number; speed: number; seed: number }

// Four silk ribbons drifting diagonally across the hero: royal blue, gold, violet and a hint of ink.
const RIBBONS: Ribbon[] = [
  { rgb: '27,63,208', base: 0.6, slope: -0.32, amp: 46, thick: 150, alpha: 0.34, speed: 1, seed: 0 },
  { rgb: '190,140,64', base: 0.7, slope: 0.22, amp: 38, thick: 120, alpha: 0.38, speed: 0.8, seed: 2.1 },
  { rgb: '104,76,190', base: 0.44, slope: -0.12, amp: 54, thick: 96, alpha: 0.24, speed: 1.15, seed: 4.2 },
  { rgb: '21,19,15', base: 0.84, slope: 0.3, amp: 30, thick: 70, alpha: 0.16, speed: 0.9, seed: 5.7 },
]
const STRANDS = 26

/**
 * Silk ribbons: each is a bundle of hair-fine threads that twists as it drifts, so the ribbon folds to a single line
 * and opens again, like a scarf turning in a slow breeze. The pointer lifts the silk gently.
 * Canvas 2D, drawn only while on screen; with reduced motion it draws one still frame.
 */
export function SilkRibbons({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = reduceMotion()
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (still) draw(6000)
    }
    const pointer = { x: -9999, y: -9999, ex: -9999, ey: -9999 }
    const host = canvas.closest('section') ?? canvas.parentElement! // the backdrop itself ignores the pointer
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const onLeave = () => ((pointer.x = -9999), (pointer.y = -9999))

    function draw(t: number) {
      ctx!.clearRect(0, 0, w, h)
      pointer.ex += (pointer.x - pointer.ex) * 0.04
      pointer.ey += (pointer.y - pointer.ey) * 0.04
      const scale = Math.min(1, w / 1200) // narrower, thinner silk on phones
      ctx!.lineWidth = 1
      for (const r of RIBBONS) {
        const tt = t * 0.00022 * r.speed
        for (let s = 0; s < STRANDS; s++) {
          const k = (s / (STRANDS - 1)) * 2 - 1 // -1..1 across the ribbon
          ctx!.beginPath()
          for (let x = -20; x <= w + 20; x += 10) {
            const u = x / w
            const centre =
              h * (r.base + r.slope * (u - 0.5)) +
              Math.sin(u * 3.1 + tt * 1.3 + r.seed) * r.amp * scale +
              Math.sin(u * 7.3 - tt * 0.9 + r.seed * 1.7) * r.amp * 0.35 * scale
            const twist = Math.cos(u * 4.2 + tt * 1.6 + r.seed) // the fold: width swings through zero
            const dx = x - pointer.ex
            const lift = -46 * Math.exp(-(dx * dx) / (2 * 220 * 220)) * Math.exp(-((centre - pointer.ey) ** 2) / (2 * 200 * 200))
            const y = centre + k * (r.thick * scale * 0.5) * twist + lift
            if (x === -20) ctx!.moveTo(x, y)
            else ctx!.lineTo(x, y)
          }
          // denser in the middle of the ribbon, fading to its edges
          ctx!.strokeStyle = `rgba(${r.rgb},${r.alpha * (0.25 + 0.75 * (1 - k * k))})`
          ctx!.stroke()
        }
      }
    }
    let raf = 0
    const loop = (t: number) => {
      draw(t)
      raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting && !still) raf = requestAnimationFrame(loop)
    })
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    io.observe(canvas)
    if (!still) {
      host.addEventListener('pointermove', onMove)
      host.addEventListener('pointerleave', onLeave)
    }
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return <canvas ref={ref} className={className} aria-hidden />
}
