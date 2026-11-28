import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { TOTAL, WAYPOINTS } from './layout'
import { S } from './state'

gsap.registerPlugin(ScrollTrigger)

type Vars = gsap.TweenVars

/**
 * THE master timeline. Its duration is TOTAL "scroll units" and it is scrubbed by the page scroll.
 * Every 3D parameter, camera move and line of typography is a tween on this one timeline, so
 * the whole film plays forwards and backwards exactly in step with the scrollbar.
 */
export function buildTimeline(root: HTMLElement, scroller: HTMLElement) {
  Object.assign(S, {
    p: 0, cam: 0, energy: 0, core: 0, open: 0, flash: 0, form: 0, detach: 0, code: 0,
    bridge: 0, portal: 0, converge: 0, burst: 0, warp: 0, speed: 0,
  })

  const q = (sel: string) => root.querySelector<HTMLElement>(`[data-beat="${sel}"]`)!
  const chars = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('.ch'))
  const words = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('.wd'))

  // fires the time-based ignition once the visitor reaches the portal
  const burst = gsap.to(S, { burst: 1, duration: 3.6, ease: 'power3.out', paused: true })
  let fired = false

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: scroller,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      onUpdate: (self) => {
        const on = self.progress > 0.975
        if (on !== fired) {
          fired = on
          if (on) burst.timeScale(1).play()
          else burst.timeScale(2.2).reverse()
        }
      },
    },
  })

  /** a state tween with explicit start/end so scrubbing never loses its place */
  const ft = (target: object, from: Vars, to: Vars, at: number, dur: number, ease = 'none') =>
    tl.fromTo(target, from, { ...to, duration: dur, ease, immediateRender: false }, at)

  // ── master clock + camera ────────────────────────────────
  ft(S, { p: 0 }, { p: TOTAL }, 0, TOTAL)
  WAYPOINTS.forEach((w, i) => {
    if (!i) return
    const prev = WAYPOINTS[i - 1]
    ft(S, { cam: i - 1 }, { cam: i }, prev.t, w.t - prev.t, w.ease ?? 'none')
  })

  // ── 3D scene parameters ──────────────────────────────────
  ft(S, { energy: 0 }, { energy: 1 }, 1, 9, 'power2.inOut')
  ft(S, { core: 0 }, { core: 1 }, 0, 9, 'power2.in')
  ft(S, { open: 0 }, { open: 1 }, 8.5, 7, 'power2.inOut')
  ft(S, { flash: 0 }, { flash: 1 }, 16.6, 1.2, 'power2.in')
  ft(S, { flash: 1 }, { flash: 0 }, 17.8, 3.2, 'power2.out')
  ft(S, { form: 0 }, { form: 1 }, 19.5, 7, 'power1.inOut')
  ft(S, { code: 0 }, { code: 1 }, 24, 6)
  ft(S, { detach: 0 }, { detach: 1 }, 27.5, 7, 'power1.in')
  ft(S, { bridge: 0 }, { bridge: 1 }, 71.5, 9)
  ft(S, { portal: 0 }, { portal: 1 }, 79.5, 8, 'power1.inOut')
  ft(S, { converge: 0 }, { converge: 1 }, 81.5, 7, 'power2.inOut')

  // ── typography ───────────────────────────────────────────
  const show = (el: HTMLElement, a: number, b: number, out?: [number, number], vars: { y?: number; blur?: number; scale?: number } = {}) => {
    const y = vars.y ?? 30
    gsap.set(el, { autoAlpha: 0 })
    tl.fromTo(el, { autoAlpha: 0, y, filter: `blur(${vars.blur ?? 10}px)`, scale: vars.scale ?? 1 }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', scale: 1, duration: b - a, ease: 'power2.out', immediateRender: false }, a)
    if (out)
      tl.fromTo(el, { autoAlpha: 1, y: 0, filter: 'blur(0px)' }, { autoAlpha: 0, y: -y, filter: 'blur(8px)', duration: out[1] - out[0], ease: 'power2.in', immediateRender: false }, out[0])
  }
  const reveal = (parts: HTMLElement[], a: number, dur: number, stagger: number | { amount: number }) => {
    gsap.set(parts, { yPercent: 115, opacity: 0, rotateX: -70 })
    tl.fromTo(parts, { yPercent: 115, opacity: 0, rotateX: -70 }, { yPercent: 0, opacity: 1, rotateX: 0, duration: dur, stagger, ease: 'power3.out', immediateRender: false }, a)
  }

  // 01 — the awakening
  const intro = q('intro')
  show(intro, 0.4, 2.6, [5.4, 8], { y: 20 })
  const hero = q('hero')
  gsap.set(hero, { autoAlpha: 0 })
  tl.set(hero, { autoAlpha: 1 }, 10.3)
  tl.set(hero, { autoAlpha: 0 }, 18.5)
  reveal(chars(q('hero-name')), 10.5, 3.2, 0.28)
  show(q('hero-role'), 13, 15.2, undefined, { y: 24 })
  show(q('hero-quote'), 14.2, 16.4, undefined, { y: 24 })
  tl.fromTo(hero, { scale: 1, filter: 'blur(0px)' }, { scale: 1.9, filter: 'blur(14px)', duration: 1.9, ease: 'power2.in', immediateRender: false }, 16.7)
  tl.fromTo(hero, { opacity: 1 }, { opacity: 0, duration: 1.2, ease: 'power1.in', immediateRender: false }, 17.2)
  tl.set(hero, { scale: 1, filter: 'blur(0px)', opacity: 1 }, 18.6)
  // the white-orange flash that hides the hyperspace jump
  const flash = q('flash')
  gsap.set(flash, { opacity: 0 })
  tl.fromTo(flash, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.in', immediateRender: false }, 16.6)
  tl.fromTo(flash, { opacity: 1 }, { opacity: 0, duration: 3.2, ease: 'power2.out', immediateRender: false }, 17.8)

  // 02 — the digital mind
  show(q('mind-kicker'), 21.2, 23, [25.6, 27.2], { y: 16 })
  const mind = q('mind-text')
  gsap.set(mind, { autoAlpha: 0 })
  tl.set(mind, { autoAlpha: 1 }, 27.2)
  tl.set(mind, { autoAlpha: 0 }, 35.6)
  const mw = words(mind)
  gsap.set(mw, { opacity: 0, y: 24, filter: 'blur(12px)' })
  tl.fromTo(mw, { opacity: 0, y: 24, filter: 'blur(12px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 4.2, stagger: 0.32, ease: 'power2.out', immediateRender: false }, 27.4)
  tl.fromTo(mind, { opacity: 1, y: 0, filter: 'blur(0px)' }, { opacity: 0, y: -40, filter: 'blur(10px)', duration: 1.4, ease: 'power2.in', immediateRender: false }, 34.2)
  tl.set(mind, { opacity: 1, y: 0, filter: 'blur(0px)' }, 35.7)

  // 03 — the universe of skills
  show(q('skills-title'), 37.4, 39.6, [41.2, 43], { y: 36, scale: 0.94 })
  show(q('skills-ui'), 41.6, 43.4, [56, 57.4], { y: 20 })

  // 04 — selected work: minimal, one quiet statement per project
  show(q('work-title'), 55.8, 57.4, [58.2, 59.2], { y: 14 })
  const proj: [string, number, number, number, number][] = [
    ['project-0', 57.4, 58.8, 61.2, 62.2],
    ['project-1', 61.4, 62.8, 65.0, 66.0],
    ['project-2', 65.2, 66.6, 68.8, 69.8],
    ['project-3', 69.2, 70.4, 71.6, 72.2],
  ]
  proj.forEach(([id, a, b, c, d]) => show(q(id), a, b, [c, d], { y: 22, blur: 8 }))

  // 05 — experience: the bridge builds, each gate reveals a milestone
  show(q('bridge-title'), 71.8, 73.6, [74.2, 75.2], { y: 30, scale: 0.95 })
  const windows: [number, number, number, number][] = [
    [74.6, 76, 76.6, 77.6],
    [77.1, 78.4, 79.1, 80.1],
    [79.6, 80.9, 81.6, 82.6],
    [82.1, 83.4, 85.2, 86.2],
  ]
  windows.forEach(([a, b, c, d], i) => show(q(`mile-${i}`), a, b, [c, d], { y: 34 }))

  // 06 — the portal
  show(q('portal-quote'), 86.2, 88.4, [89.6, 90.4], { y: 30, blur: 14 })
  const cta = q('portal-cta')
  gsap.set(cta, { autoAlpha: 0 })
  tl.set(cta, { autoAlpha: 1 }, 89.6)
  reveal(chars(q('cta-title')), 89.7, 1.1, { amount: 1 })
  show(q('cta-links'), 90.6, 92, undefined, { y: 22 })

  // pad so the very end of the page holds on the finished composition
  tl.set({}, {}, TOTAL)
  if (import.meta.env.DEV && Math.abs(tl.duration() - TOTAL) > 0.01) console.warn(`[timeline] duration ${tl.duration()} != TOTAL ${TOTAL} — scroll mapping will drift`)
  return tl
}
