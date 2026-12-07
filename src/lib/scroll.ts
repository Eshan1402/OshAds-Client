import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null
const tick = (t: number) => lenis?.raf(t * 1000)

/** Smooth scrolling for the public site, driving ScrollTrigger from GSAP's ticker. Returns a stop function. */
export function startSmoothScroll() {
  if (reduceMotion() || lenis) return () => {}
  lenis = new Lenis({ lerp: 0.09 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

/** Jumps straight to a scroll position. Lenis keeps its own position, so moving the window alone isn't enough. */
export function jumpTo(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
  else window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })
}

/** Smooth scroll to an element (hash links). */
export function scrollToEl(el: Element) {
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -80, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

/**
 * Fade-up for anything marked `data-reveal`, on every page, including content that arrives later (data loads).
 * Items entering together are staggered. Uses IntersectionObserver, so it costs nothing while scrolling.
 */
export function startReveal() {
  if (reduceMotion() || !('IntersectionObserver' in window)) return () => {}
  // What is already on screen (a server-rendered first view) stays as painted; only content further down fades up.
  document.querySelectorAll('[data-reveal]').forEach((el) => el.getBoundingClientRect().top < innerHeight && el.classList.add('is-in'))
  document.documentElement.classList.add('reveal-on')
  const io = new IntersectionObserver(
    (entries) => {
      let i = 0
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const el = e.target as HTMLElement
        el.style.transitionDelay = `${Math.min(i++, 8) * 70}ms`
        el.classList.add('is-in')
        io.unobserve(el)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  )
  const watch = (root: ParentNode) => root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el))
  watch(document)
  const mo = new MutationObserver((list) => {
    for (const m of list) m.addedNodes.forEach((n) => n instanceof Element && (n.matches('[data-reveal]') ? io.observe(n) : watch(n)))
  })
  mo.observe(document.body, { childList: true, subtree: true })
  return () => {
    io.disconnect()
    mo.disconnect()
    document.documentElement.classList.remove('reveal-on')
  }
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
