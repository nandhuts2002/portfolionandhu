import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { TOTAL } from './experience/layout'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Smooth scrolling, wired into GSAP's ticker so ScrollTrigger and the 3D loop stay in lock-step. */
export function initScroll() {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.85, touchMultiplier: 1.15 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t: number) => lenis?.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

/** Jump the journey to a timeline position (0–TOTAL). */
export function scrollToTime(t: number, immediate = false) {
  const max = document.documentElement.scrollHeight - window.innerHeight
  const y = (t / TOTAL) * max
  if (lenis) lenis.scrollTo(y, { duration: immediate ? 0 : 3, immediate, easing: (x) => 1 - Math.pow(1 - x, 3) })
  else window.scrollTo({ top: y })
}
