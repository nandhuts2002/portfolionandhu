import { useMemo } from 'react'
import { AdditiveBlending } from 'three'
import { glowTexture } from './textures'
import type { V3 } from '../types'

const CLOUDS: { p: V3; s: number; c: string; o: number }[] = [
  { p: [0, 0, -70], s: 190, c: '#ff5a0a', o: 0.1 },
  { p: [-70, 34, -30], s: 170, c: '#1d5fff', o: 0.09 },
  { p: [60, -30, -40], s: 150, c: '#ff7a2a', o: 0.06 },
  { p: [0, 6, -170], s: 150, c: '#ff5a0a', o: 0.09 },
  { p: [-50, -20, -120], s: 150, c: '#1f68ff', o: 0.1 },
  { p: [44, 22, -190], s: 140, c: '#ff7a2a', o: 0.07 },
  { p: [0, 0, -300], s: 260, c: '#ff6a1a', o: 0.07 },
  { p: [70, 40, -280], s: 230, c: '#2b6bff', o: 0.12 },
  { p: [-90, -30, -330], s: 240, c: '#1f48ff', o: 0.1 },
  { p: [0, 20, -700], s: 240, c: '#ff5a0a', o: 0.05 },
  { p: [-90, -10, -760], s: 260, c: '#2b6bff', o: 0.08 },
  { p: [0, 0, -880], s: 420, c: '#ff5a0a', o: 0.16 },
]

/** Huge, faint, additive colour clouds — they give the void depth and the two-accent palette. */
export function Nebulae() {
  const map = useMemo(() => glowTexture(), [])
  return (
    <group>
      {CLOUDS.map((c, i) => (
        <sprite key={i} position={c.p} scale={[c.s, c.s, 1]}>
          <spriteMaterial map={map} color={c.c} opacity={c.o} blending={AdditiveBlending} depthWrite={false} fog={false} transparent />
        </sprite>
      ))}
    </group>
  )
}
