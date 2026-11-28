import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BoxGeometry, Color, type Group, type Mesh, MeshBasicMaterial, MeshStandardMaterial, TorusGeometry } from 'three'
import { clamp, mulberry32 } from '../../lib/math'
import { milestones } from '../../data/content'
import { POS } from '../layout'
import { Motes } from '../shared/Motes'
import { labelTexture } from '../shared/textures'
import { useRangeVisible } from '../shared/useRangeVisible'
import { S, useUI } from '../state'

const HDR = (r: number, g: number, b: number) => new Color().setRGB(r, g, b)
const Z0 = POS.bridgeStart
const LEN = Z0 - POS.bridgeEnd // positive length
const MODULES = 18
const DZ = LEN / MODULES
const GATES = [-712, -729, -746, -763]
const YEARS = ['2020', '2023', '2024', 'NOW']

const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3)

interface PartRef {
  mesh: Mesh | null
  home: [number, number, number]
  from: [number, number, number]
  delay: number
}

function Module({ index, mats, geos }: { index: number; mats: Record<string, MeshStandardMaterial | MeshBasicMaterial>; geos: Record<string, BoxGeometry | TorusGeometry> }) {
  const group = useRef<Group>(null)
  const z = -(index + 0.5) * DZ // local z; the parent group is offset by Z0
  const rnd = useMemo(() => mulberry32(index * 31 + 7), [index])
  const parts = useRef<PartRef[]>([])
  const spec = useMemo(() => {
    const r = rnd
    const side = (v: number) => (r() < 0.5 ? -v : v)
    return [
      { k: 'deck', home: [0, 0, 0], from: [side(4), -9 - r() * 4, 0], delay: 0, scale: [10, 0.4, DZ - 0.1] },
      { k: 'beam', home: [0, -0.6, 0], from: [0, -12, side(3)], delay: 0.12, scale: [1.8, 0.7, DZ - 0.1] },
      { k: 'edgeL', home: [-4.9, 0.22, 0], from: [-9, 3, 0], delay: 0.3, scale: [0.12, 0.08, DZ - 0.1] },
      { k: 'edgeR', home: [4.9, 0.22, 0], from: [9, 3, 0], delay: 0.3, scale: [0.12, 0.08, DZ - 0.1] },
      { k: 'postL', home: [-4.8, 0.6, 0], from: [-6, 7, 0], delay: 0.42, scale: [0.1, 1.2, 0.1] },
      { k: 'postR', home: [4.8, 0.6, 0], from: [6, 7, 0], delay: 0.46, scale: [0.1, 1.2, 0.1] },
      { k: 'railL', home: [-4.8, 1.2, 0], from: [-6, 9, 0], delay: 0.55, scale: [0.07, 0.07, DZ - 0.1] },
      { k: 'railR', home: [4.8, 1.2, 0], from: [6, 9, 0], delay: 0.58, scale: [0.07, 0.07, DZ - 0.1] },
    ] as const
  }, [rnd])

  useFrame(() => {
    const g = group.current
    if (!g) return
    const front = S.bridge * (LEN + 26)
    const a = clamp((front - index * DZ) / 26)
    g.visible = a > 0.001
    if (!g.visible) return
    spec.forEach((p, i) => {
      const m = parts.current[i]?.mesh
      if (!m) return
      const e = easeOut((a - p.delay * 0.6) / (1 - p.delay * 0.6))
      m.position.set(p.from[0] + (p.home[0] - p.from[0]) * e, p.from[1] + (p.home[1] - p.from[1]) * e, p.from[2] + (p.home[2] - p.from[2]) * e)
      m.scale.set(p.scale[0] * (0.2 + 0.8 * e), p.scale[1] * (0.2 + 0.8 * e), p.scale[2] * (0.2 + 0.8 * e))
    })
  })

  return (
    <group ref={group} position={[0, 0, z]}>
      {spec.map((p, i) => (
        <mesh
          key={p.k}
          ref={(m) => void (parts.current[i] = { mesh: m, home: [...p.home], from: [...p.from], delay: p.delay })}
          geometry={geos.box as BoxGeometry}
          material={p.k.startsWith('edge') ? mats.edge : p.k.startsWith('rail') || p.k.startsWith('post') ? mats.rail : p.k === 'beam' ? mats.beam : mats.deck}
        />
      ))}
    </group>
  )
}

function Rib({ index, mat, geo }: { index: number; mat: MeshBasicMaterial; geo: TorusGeometry }) {
  const m = useRef<Mesh>(null)
  const z = -(index * 2 + 1) * DZ
  useFrame(() => {
    if (!m.current) return
    const front = S.bridge * (LEN + 26)
    const a = clamp((front - (index * 2 + 1) * DZ - 4) / 22)
    m.current.visible = a > 0.001
    const e = easeOut(a)
    m.current.scale.setScalar(0.3 + 0.7 * e)
    m.current.rotation.z = (1 - e) * (index % 2 ? 1.2 : -1.2)
  })
  return <mesh ref={m} geometry={geo} material={mat} position={[0, 0, z]} rotation-x={0} />
}

function Gate({ z, index }: { z: number; index: number }) {
  const g = useRef<Group>(null)
  const ringA = useRef<Mesh>(null)
  const { texture, aspect } = useMemo(() => labelTexture(YEARS[index], index === 3 ? '#ffb070' : '#ffd0a0', 140), [index])
  useFrame(({ clock }) => {
    if (!g.current) return
    const t = clock.elapsedTime
    const front = S.bridge * (LEN + 26)
    const a = easeOut((front - (Z0 - z) - 6) / 14)
    g.current.visible = a > 0.001
    g.current.scale.setScalar(0.1 + 0.9 * a)
    g.current.rotation.z = (1 - a) * 1.5
    if (ringA.current) ringA.current.rotation.z = t * (index % 2 ? 0.2 : -0.2)
  })
  return (
    <group ref={g} position={[0, 3.2, z]}>
      <mesh>
        <torusGeometry args={[7.2, 0.16, 12, 120]} />
        <meshBasicMaterial color={HDR(5, 1.7, 0.3)} toneMapped={false} />
      </mesh>
      <mesh ref={ringA}>
        <torusGeometry args={[6.4, 0.05, 8, 120, Math.PI * 1.5]} />
        <meshBasicMaterial color={HDR(0.7, 2, 5)} toneMapped={false} />
      </mesh>
      <mesh position={[0, 8.4, 0]} scale={[2.2 * aspect, 2.2, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  )
}

export function Bridge() {
  const tier = useUI((s) => s.tier)
  const root = useRef<Group>(null)
  useRangeVisible(root, 66, 93)
  void milestones

  const { mats, geos, ribGeo, ribMat } = useMemo(() => {
    return {
      mats: {
        deck: new MeshStandardMaterial({ color: '#0a0a0e', metalness: 1, roughness: 0.28, envMapIntensity: 1.3 }),
        beam: new MeshStandardMaterial({ color: '#050507', metalness: 1, roughness: 0.4, envMapIntensity: 1 }),
        edge: new MeshBasicMaterial({ color: HDR(6, 2, 0.35), toneMapped: false }),
        rail: new MeshBasicMaterial({ color: HDR(0.6, 1.8, 4.5), toneMapped: false }),
      },
      geos: { box: new BoxGeometry(1, 1, 1) },
      ribGeo: new TorusGeometry(5.8, 0.07, 8, 80, Math.PI),
      ribMat: new MeshBasicMaterial({ color: HDR(3.6, 1.3, 0.25), toneMapped: false }),
    }
  }, [])

  return (
    <group ref={root}>
      <pointLight position={[0, 6, -730]} color="#ff7a2a" intensity={110} distance={60} decay={1.6} />
      <pointLight position={[0, 6, -760]} color="#4a86ff" intensity={90} distance={60} decay={1.6} />
      <group position={[0, 0, Z0]}>
        {Array.from({ length: MODULES }, (_, i) => (
          <Module key={i} index={i} mats={mats} geos={geos} />
        ))}
        {Array.from({ length: Math.floor(MODULES / 2) }, (_, i) => (
          <Rib key={i} index={i} mat={ribMat} geo={ribGeo} />
        ))}
      </group>
      {GATES.map((z, i) => (
        <Gate key={z} z={z} index={i} />
      ))}
      <group position={[0, 0, -730]}>
        <Motes count={tier === 'high' ? 600 : 240} radius={14} height={16} y0={-3} color="#ff9a4d" size={1} speed={0.5} seed={4} hdr={2.2} />
      </group>
      <group position={[0, 0, -762]}>
        <Motes count={tier === 'high' ? 400 : 160} radius={14} height={16} y0={-3} color="#6fa6ff" size={1} speed={0.5} seed={6} hdr={2.2} />
      </group>
    </group>
  )
}

