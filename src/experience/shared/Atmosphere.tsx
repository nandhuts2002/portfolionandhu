import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Color, FogExp2 } from 'three'
import { S } from '../state'

const BASE = new Color('#020204')
const SKILLS = new Color('#02040c')

/** Blends sky colour + fog between environments so scene changes never pop. */
export function Atmosphere() {
  const scene = useThree((s) => s.scene)
  const bg = useMemo(() => new Color(BASE), [])
  const fog = useMemo(() => new FogExp2(BASE, 0.0018), [])
  const tmp = useMemo(() => new Color(), [])

  useEffect(() => {
    scene.background = bg
    scene.fog = fog
    return () => {
      scene.fog = null
    }
  }, [scene, bg, fog])

  useFrame(() => {
    const skills = Math.max(0, Math.min(1, (S.p - 36) / 6)) * (1 - Math.max(0, Math.min(1, (S.p - 57) / 3)))
    bg.copy(BASE).lerp(SKILLS, skills)
    tmp.copy(bg)
    fog.color.copy(tmp)
    fog.density = 0.0018
  })
  return null
}
