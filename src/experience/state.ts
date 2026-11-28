import { create } from 'zustand'
import type { Tier } from '../lib/device'

/**
 * Mutable animation state. The GSAP master timeline writes to this every scroll frame and the
 * three.js scenes read it inside useFrame — no React re-renders on the hot path.
 */
export const S = {
  /** timeline time 0–100 */
  p: 0,
  /** fractional camera waypoint index */
  cam: 0,
  // 01 awakening
  energy: 0,
  core: 0,
  open: 0,
  flash: 0,
  // 02 digital mind
  form: 0,
  detach: 0,
  code: 0,
  // 05 bridge
  bridge: 0,
  // 06 portal
  portal: 0,
  converge: 0,
  /** time-based, not scroll-based: the ignition at the very end */
  burst: 0,
  // derived each frame by the camera rig
  warp: 0,
  speed: 0,
}

/** Written by the hovered planet, read by the camera rig. */
export const HOVER = { active: false, x: 0, y: 0, z: 0, r: 1, blend: 0 }

interface UI {
  tier: Tier
  ready: boolean
  hovered: number | null
  contactOpen: boolean
  setTier: (t: Tier) => void
  setReady: (r: boolean) => void
  setHovered: (i: number | null) => void
  setContactOpen: (o: boolean) => void
}

export const useUI = create<UI>((set) => ({
  tier: 'high',
  ready: false,
  hovered: null,
  contactOpen: false,
  setTier: (tier) => set({ tier }),
  setReady: (ready) => set({ ready }),
  setHovered: (hovered) => set({ hovered }),
  setContactOpen: (contactOpen) => set({ contactOpen }),
}))
