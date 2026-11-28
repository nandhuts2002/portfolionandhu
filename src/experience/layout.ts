import type { V3 } from './types'

/** Where every environment lives in the one continuous universe (camera travels towards -Z). */
export const POS = {
  mono: [0, 0, 0] as V3,
  head: [0, 0, -140] as V3,
  sun: [0, 0, -300] as V3,
  bridgeStart: -692,
  bridgeEnd: -776,
  portal: [0, 0, -860] as V3,
}

/** The timeline is TOTAL "scroll units"; each scene owns a slice. */
export const TOTAL = 92

export const RANGE = {
  awaken: [0, 19] as const,
  mind: [19, 35] as const,
  skills: [35, 55] as const,
  projects: [55.5, 71.5] as const,
  bridge: [71, 83] as const,
  portal: [83, 92] as const,
}

export const SCENES = [
  { id: 'awaken', no: '01', title: 'The Awakening', at: 0 },
  { id: 'mind', no: '02', title: 'The Digital Mind', at: 24 },
  { id: 'skills', no: '03', title: 'The Universe of Skills', at: 40 },
  { id: 'projects', no: '04', title: 'Selected Work', at: 58 },
  { id: 'bridge', no: '05', title: 'Experience', at: 74 },
  { id: 'portal', no: '06', title: 'The Final Portal', at: 90 },
] as const

export interface Waypoint {
  /** timeline time when the camera reaches this waypoint */
  t: number
  p: V3
  l: V3
  /** easing used while travelling *to* this waypoint */
  ease?: string
}

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]

export const WAYPOINTS: Waypoint[] = [
  // ── 01 THE AWAKENING ───────────────────────────────
  { t: 0, p: [0, 3, 78], l: [0, 0, 0] },
  { t: 7, p: [5, 2.2, 46], l: [0, 0, 0], ease: 'sine.inOut' },
  { t: 13, p: [0, 0.8, 25], l: [0, 0.3, 0], ease: 'sine.inOut' },
  { t: 17.6, p: [0, 0, 5], l: [0, 0, -40], ease: 'power2.in' },
  // hyperspace — flash hides the jump
  { t: 20, p: [0, 0, -92], l: [0, 0, -140], ease: 'power1.out' },
  // ── 02 THE DIGITAL MIND ────────────────────────────
  { t: 25, p: [-13, 3, -108], l: add(POS.head, [3, 0, 0]), ease: 'sine.inOut' },
  { t: 30, p: [10, 2, -112], l: add(POS.head, [3, 0, 0]), ease: 'sine.inOut' },
  { t: 34, p: [-2, 0, -160], l: [0, 0, -240], ease: 'power1.inOut' },
  { t: 38, p: [0, 1, -230], l: POS.sun, ease: 'none' },
  // ── 03 THE UNIVERSE OF SKILLS ─────────────────────
  { t: 42, p: [34, 14, -262], l: POS.sun, ease: 'sine.inOut' },
  { t: 46, p: [-6, 20, -272], l: POS.sun, ease: 'sine.inOut' },
  { t: 49.5, p: [-38, 6, -296], l: POS.sun, ease: 'sine.inOut' },
  { t: 52.5, p: [-18, -9, -340], l: add(POS.sun, [0, 0, -30]), ease: 'sine.inOut' },
  { t: 55.5, p: [0, 3, -396], l: [0, 0, -446], ease: 'power1.inOut' },
  // ── 04 SELECTED WORK — a quiet drift past three minimal line-art objects ──
  { t: 58.5, p: [-1, 1.4, -428], l: [0.6, 0.4, -446], ease: 'sine.inOut' },
  { t: 62.4, p: [1, 1.2, -486], l: [-0.6, 0.4, -504], ease: 'sine.inOut' },
  { t: 66.2, p: [-1, 1.2, -542], l: [0.6, 0.4, -560], ease: 'sine.inOut' },
  { t: 69.6, p: [0, 2.4, -610], l: [0, 0.4, -650], ease: 'sine.inOut' },
  // ── 05 EXPERIENCE ─────────────────────────────────
  { t: 72.5, p: [0, 7, -668], l: [0, 0, -730], ease: 'power1.inOut' },
  { t: 75, p: [0, 3.6, -704], l: [0, 1.6, -734], ease: 'sine.inOut' },
  { t: 77.5, p: [0, 3.6, -721], l: [0, 1.6, -750], ease: 'sine.inOut' },
  { t: 80, p: [0, 3.6, -738], l: [0, 1.6, -768], ease: 'sine.inOut' },
  { t: 82.5, p: [0, 3.6, -755], l: [0, 1.6, -800], ease: 'sine.inOut' },
  // ── 06 THE FINAL PORTAL ───────────────────────────
  { t: 87, p: [0, 3, -778], l: [0, 0.5, -860], ease: 'sine.inOut' },
  { t: 92, p: [0, 1.4, -800], l: [0, 0, -860], ease: 'sine.out' },
]
