import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  type Group,
  IcosahedronGeometry,
  type InstancedMesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  type PointLight,
  type Sprite,
  TorusGeometry,
  type SpriteMaterial,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { clamp, mulberry32, smooth } from '../../lib/math'
import { S, useUI } from '../state'
import { glowTexture, raysTexture } from '../shared/textures'
import { useRangeVisible } from '../shared/useRangeVisible'
import { makeVeinMaterial } from './veinMaterial'

const HDR = (r: number, g: number, b: number) => new Color().setRGB(r, g, b)

// each face of the cube: orientation, how it drifts away, how it tilts, and when it starts
const PANELS = [
  { pos: [0, 0, 5.7], rot: [0, 0, 0], dir: [0, 24, 6], spin: [-1.25, 0.2, 0], delay: 0 },
  { pos: [0, 0, -5.7], rot: [0, Math.PI, 0], dir: [0, 0, 18], spin: [0.5, 0, 0.5], delay: 0.14 },
  { pos: [5.7, 0, 0], rot: [0, Math.PI / 2, 0], dir: [0, 0, 17], spin: [0.9, 0.5, 0], delay: 0.07 },
  { pos: [-5.7, 0, 0], rot: [0, -Math.PI / 2, 0], dir: [0, 0, 17], spin: [-0.9, 0.4, 0], delay: 0.1 },
  { pos: [0, 5.7, 0], rot: [-Math.PI / 2, 0, 0], dir: [0, 0, 18], spin: [0.8, 0, 0.4], delay: 0.18 },
  { pos: [0, -5.7, 0], rot: [Math.PI / 2, 0, 0], dir: [0, 0, 18], spin: [-0.8, 0, -0.4], delay: 0.04 },
] as const

const EDGES: [number, number, number, number][] = []
for (const a of [-1, 1])
  for (const b of [-1, 1]) {
    EDGES.push([0, a * 5, b * 5, 0]) // along X
    EDGES.push([a * 5, 0, b * 5, 1]) // along Y
    EDGES.push([a * 5, b * 5, 0, 2]) // along Z
  }

const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3)

export function Monolith() {
  const tier = useUI((s) => s.tier)
  const root = useRef<Group>(null)
  const spin = useRef<Group>(null)
  const panelRefs = useRef<(Group | null)[]>([])
  const innerRefs = useRef<(Group | null)[]>([])
  const rings = useRef<(Group | null)[]>([])
  const core = useRef<Group>(null)
  const cage = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  const halo = useRef<Sprite>(null)
  const haloMat = useRef<SpriteMaterial>(null)
  const raysRef = useRef<Sprite>(null)
  const raysMat = useRef<SpriteMaterial>(null)
  const debris = useRef<InstancedMesh>(null)

  useRangeVisible(root, -1, 22)

  const panelGeo = useMemo(() => new RoundedBoxGeometry(9.7, 9.7, 1.4, 3, 0.16), [])
  const veins = useMemo(() => PANELS.map((_, i) => makeVeinMaterial(i * 1.37 + 0.4)), [])
  const edgeGeo = useMemo(() => new BoxGeometry(1, 1, 1), [])
  const edgeMat = useMemo(() => new MeshBasicMaterial({ color: HDR(7, 2.2, 0.35), toneMapped: false }), [])
  const coreMat = useMemo(() => new MeshBasicMaterial({ color: HDR(10, 4, 0.9), toneMapped: false }), [])
  const cageMat = useMemo(() => new MeshBasicMaterial({ color: HDR(3.2, 1.1, 0.2), wireframe: true, toneMapped: false, transparent: true }), [])
  const ringMat = useMemo(() => new MeshBasicMaterial({ color: HDR(4, 1.4, 0.25), toneMapped: false }), [])
  const beadMat = useMemo(() => new MeshBasicMaterial({ color: HDR(2.5, 4.5, 9), toneMapped: false }), [])
  const metal = useMemo(() => new MeshStandardMaterial({ color: '#08080b', metalness: 1, roughness: 0.34, flatShading: true }), [])
  const glow = useMemo(() => glowTexture(), [])
  const rays = useMemo(() => raysTexture(), [])
  const coreGeo = useMemo(() => new IcosahedronGeometry(1.5, 5), [])
  const cageGeo = useMemo(() => new IcosahedronGeometry(2.9, 1), [])
  const ringGeos = useMemo(() => [9.4, 12.2, 15.4].map((r) => new TorusGeometry(r, 0.05, 8, 200)), [])
  const shardGeo = useMemo(() => new IcosahedronGeometry(1, 0), [])

  const shardCount = tier === 'high' ? 90 : 40
  const shards = useMemo(() => {
    const rnd = mulberry32(99)
    return Array.from({ length: shardCount }, () => {
      const r = 12 + Math.pow(rnd(), 0.8) * 34
      const a = rnd() * Math.PI * 2
      const y = (rnd() - 0.5) * 30
      return {
        r,
        a,
        y,
        s: 0.25 + Math.pow(rnd(), 2.4) * 1.5,
        sy: 0.5 + rnd() * 1.6,
        spd: (0.02 + rnd() * 0.06) * (rnd() < 0.5 ? -1 : 1),
        rx: rnd() * 6,
        rz: rnd() * 6,
        rs: 0.2 + rnd() * 0.6,
      }
    })
  }, [shardCount])
  const dummy = useMemo(() => new Object3D(), [])

  useFrame(({ clock }) => {
    if (!root.current?.visible) return
    const t = clock.elapsedTime
    const energy = smooth(0, 1, S.energy)
    const open = S.open
    const coreS = S.core

    veins.forEach((v) => {
      v.uniforms.uTime.value = t
      v.uniforms.uEnergy.value = energy
    })

    // the cube opens like a flower, each face on its own delay
    PANELS.forEach((p, i) => {
      const outer = panelRefs.current[i]
      const inner = innerRefs.current[i]
      if (!outer || !inner) return
      const e = easeOut((open - p.delay) / 0.7)
      outer.position.set(p.pos[0], p.pos[1], p.pos[2])
      inner.position.set(p.dir[0] * e, p.dir[1] * e, p.dir[2] * e)
      inner.rotation.set(p.spin[0] * e, p.spin[1] * e, p.spin[2] * e)
    })

    // slow, heavy rotation — gets lazier as it opens
    if (spin.current) {
      spin.current.rotation.y = t * 0.035 + S.p * 0.012
      spin.current.rotation.x = Math.sin(t * 0.07) * 0.06
    }

    // the awakening core: starts as a pin-prick, swells to a star
    const pulse = 1 + Math.sin(t * 2.2) * 0.04 + Math.sin(t * 5.1) * 0.015
    const cs = (0.06 + 0.94 * smooth(0, 1, coreS)) * pulse
    core.current?.scale.setScalar(cs)
    if (cage.current) {
      cage.current.rotation.y = t * 0.4
      cage.current.rotation.x = t * 0.23
      cage.current.scale.setScalar(smooth(0.1, 0.9, open) * 1.1)
      cageMat.opacity = 0.35 * smooth(0, 0.6, open)
    }
    if (light.current) light.current.intensity = (30 + 420 * coreS) * pulse * (0.35 + 0.65 * energy)
    if (halo.current && haloMat.current) {
      const hs = 2.2 + smooth(0, 1, coreS) * 14 + open * 7
      halo.current.scale.set(hs, hs, 1)
      haloMat.current.opacity = (0.25 + 0.4 * coreS) * (0.85 + 0.15 * pulse)
    }
    if (raysRef.current && raysMat.current) {
      const rs = 10 + open * 56
      raysRef.current.scale.set(rs, rs, 1)
      raysMat.current.rotation = t * 0.06
      raysMat.current.opacity = 0.32 * smooth(0.05, 0.7, open)
    }
    edgeMat.color.setRGB(7 * (0.35 + 0.65 * energy), 2.2 * (0.35 + 0.65 * energy), 0.35)

    rings.current.forEach((g, i) => {
      if (!g) return
      const e = smooth(0.15 + i * 0.12, 0.85, open)
      g.scale.setScalar(Math.max(e, 0.0001))
      g.rotation.x = 0.9 + i * 0.55 + t * (0.12 + i * 0.05) * (i % 2 ? -1 : 1)
      g.rotation.y = t * (0.09 + i * 0.04)
      g.rotation.z = i * 0.7
    })

    if (debris.current) {
      const e = smooth(0.05, 0.9, open) * 0.8 + 0.2
      shards.forEach((s, i) => {
        const a = s.a + t * s.spd
        dummy.position.set(Math.cos(a) * s.r, s.y + Math.sin(t * 0.2 + i) * 0.6, Math.sin(a) * s.r)
        dummy.rotation.set(s.rx + t * s.rs, 0, s.rz + t * s.rs * 0.7)
        dummy.scale.set(s.s * e, s.s * s.sy * e, s.s * e)
        dummy.updateMatrix()
        debris.current!.setMatrixAt(i, dummy.matrix)
      })
      debris.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group ref={root}>
      <pointLight ref={light} color="#ff7a2a" distance={90} decay={1.4} intensity={30} />
      <group ref={spin}>
        {PANELS.map((p, i) => (
          <group key={i} ref={(g) => void (panelRefs.current[i] = g)} rotation={[p.rot[0], p.rot[1], p.rot[2]]}>
            <group ref={(g) => void (innerRefs.current[i] = g)}>
              <mesh geometry={panelGeo} material={veins[i].material} />
            </group>
          </group>
        ))}
        {EDGES.map(([x, y, z, axis], i) => (
          <mesh
            key={i}
            geometry={edgeGeo}
            material={edgeMat}
            position={[x, y, z]}
            scale={axis === 0 ? [10.2, 0.11, 0.11] : axis === 1 ? [0.11, 10.2, 0.11] : [0.11, 0.11, 10.2]}
          />
        ))}
      </group>

      <group ref={core}>
        <mesh geometry={coreGeo} material={coreMat} />
      </group>
      <group ref={cage}>
        <mesh geometry={cageGeo} material={cageMat} />
      </group>
      <sprite ref={halo} renderOrder={5}>
        <spriteMaterial ref={haloMat} map={glow} color={HDR(2.2, 0.7, 0.12)} blending={AdditiveBlending} depthWrite={false} transparent fog={false} toneMapped={false} />
      </sprite>
      <sprite ref={raysRef} renderOrder={4}>
        <spriteMaterial ref={raysMat} map={rays} color={HDR(2.0, 0.8, 0.25)} blending={AdditiveBlending} depthWrite={false} transparent fog={false} toneMapped={false} />
      </sprite>

      {ringGeos.map((g, i) => (
        <group key={i} ref={(r) => void (rings.current[i] = r)}>
          <mesh geometry={g} material={ringMat} />
          <mesh position={[g.parameters.radius, 0, 0]} material={beadMat}>
            <sphereGeometry args={[0.22, 16, 16]} />
          </mesh>
        </group>
      ))}

      <instancedMesh ref={debris} args={[shardGeo, metal, shardCount]} frustumCulled={false} />
    </group>
  )
}
