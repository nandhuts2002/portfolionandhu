export type Tier = 'high' | 'low'

export function hasWebGL2(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!c.getContext('webgl2')
  } catch {
    return false
  }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Cheap heuristic: phones, tablets and weak machines get the lighter render path. */
export function detectTier(): Tier {
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const small = Math.min(window.innerWidth, window.innerHeight) < 600 || window.innerWidth < 820
  const cores = navigator.hardwareConcurrency ?? 4
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  return coarse || small || cores <= 2 || mem <= 2 ? 'low' : 'high'
}
