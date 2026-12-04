import { useEffect, useRef } from 'react'
import { reduceMotion } from '@/lib/scroll'

/**
 * Fine horizontal threads that ripple slowly, like silk in a draught, brighter towards the bottom; the cursor lifts
 * a soft swell through them. Canvas 2D, drawn only while on screen. With reduced motion it draws one still frame.
 */
export function SilkLines({ className, rgb = '111,143,255' }: { className?: string; rgb?: string }) {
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
      if (still) draw(0)
    }
    // The swell eases towards the pointer, so it trails like cloth rather than snapping.
    const pointer = { x: -9999, y: -9999, ex: -9999, ey: -9999 }
    const host = canvas.parentElement!
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const onLeave = () => ((pointer.x = -9999), (pointer.y = -9999))
    const LINES = 36
    function draw(t: number) {
      ctx!.clearRect(0, 0, w, h)
      pointer.ex += (pointer.x - pointer.ex) * 0.06
      pointer.ey += (pointer.y - pointer.ey) * 0.06
      for (let i = 0; i < LINES; i++) {
        const k = i / (LINES - 1)
        const y0 = h * (0.08 + 0.92 * k)
        ctx!.beginPath()
        for (let x = 0; x <= w + 12; x += 12) {
          const wave = Math.sin(x * 0.0055 + t * 0.00035 + i * 0.32) * 16 + Math.sin(x * 0.012 - t * 0.0005 + i * 0.18) * 7
          const dx = x - pointer.ex
          const dy = y0 - pointer.ey
          const swell = -70 * Math.exp(-(dx * dx + dy * dy) / (2 * 150 * 150))
          const y = y0 + wave * (0.35 + k) + swell
          if (x === 0) ctx!.moveTo(x, y)
          else ctx!.lineTo(x, y)
        }
        ctx!.strokeStyle = `rgba(${rgb},${0.04 + 0.26 * k * k})`
        ctx!.lineWidth = 1
        ctx!.stroke()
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
  }, [rgb])
  return <canvas ref={ref} className={className} aria-hidden />
}
