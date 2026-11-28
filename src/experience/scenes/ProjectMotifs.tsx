import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, type Group, type InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry } from 'three'
import { smooth } from '../../lib/math'
import { glowTexture } from '../shared/textures'
import { S } from '../state'
import { AdditiveBlending } from 'three'

const HDR = (r: number, g: number, b: number) => new Color().setRGB(r, g, b)
const win = (a: number, b: number, c: number, d: number) => smooth(a, b, S.p) * (1 - smooth(c, d, S.p))

/** Wraps a motif: visible only around its beat, scales in/out, drifts slowly. */
function Motif({ position, win: w, children }: { position: [number, number, number]; win: [number, number, number, number]; children: React.ReactNode }) {
  const g = useRef<Group>(null)
  const size = useThree((s) => s.size)
  const portrait = size.width / size.height < 0.9
  useFrame(({ clock }) => {
    if (!g.current) return
    const a = win(...w)
    g.current.visible = a > 0.002
    g.current.scale.setScalar(0.62 * (0.2 + 0.8 * a))
    g.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.28
    g.current.position.x = portrait ? 0 : position[0]
    g.current.position.y = position[1] + (portrait ? 3.4 : 0) + Math.sin(clock.elapsedTime * 0.5) * 0.15
  })
  return (
    <group ref={g} position={position}>
      {children}
    </group>
  )
}

/* ── 01 · FitHub — a pose-tracked skeleton ─────────────────────── */
const BONES: [number, number][] = [
  [0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [1, 8], [8, 9], [8, 10], [9, 11], [10, 12], [11, 13], [12, 14], [9, 10], [2, 3],
]
function Skeleton() {
  const { lines, points, jp } = useMemo(() => {
    const lg = new BufferGeometry()
    lg.setAttribute('position', new BufferAttribute(new Float32Array(BONES.length * 6), 3))
    const pg = new BufferGeometry()
    const arr = new Float32Array(15 * 3)
    pg.setAttribute('position', new BufferAttribute(arr, 3))
    return { lines: lg, points: pg, jp: arr }
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const k = 0.5 + 0.5 * Math.sin(t * 1.5) // 0 arms down / legs together → 1 arms up / legs apart
    const j: [number, number][] = [
      [0, 3.5], // 0 head
      [0, 2.7], // 1 neck
      [-0.95, 2.5], [0.95, 2.5], // 2,3 shoulders
      [-1.5 - 0.9 * k, 1.5 + 1.5 * k], [1.5 + 0.9 * k, 1.5 + 1.5 * k], // 4,5 elbows
      [-1.7 - 1.7 * k, 0.6 + 2.9 * k], [1.7 + 1.7 * k, 0.6 + 2.9 * k], // 6,7 wrists
      [0, 0.1], // 8 pelvis
      [-0.5, -0.1], [0.5, -0.1], // 9,10 hips
      [-0.7 - 0.5 * k, -1.9], [0.7 + 0.5 * k, -1.9], // 11,12 knees
      [-0.8 - 1.0 * k, -3.7], [0.8 + 1.0 * k, -3.7], // 13,14 ankles
    ]
    const lp = lines.attributes.position.array as Float32Array
    BONES.forEach(([a, b], i) => {
      lp[i * 6] = j[a][0]; lp[i * 6 + 1] = j[a][1]; lp[i * 6 + 2] = 0
      lp[i * 6 + 3] = j[b][0]; lp[i * 6 + 4] = j[b][1]; lp[i * 6 + 5] = 0
    })
    j.forEach((p, i) => { jp[i * 3] = p[0]; jp[i * 3 + 1] = p[1]; jp[i * 3 + 2] = 0 })
    lines.attributes.position.needsUpdate = true
    points.attributes.position.needsUpdate = true
  })
  const glow = useMemo(() => glowTexture(), [])
  return (
    <group position={[0, 0.2, 0]}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={HDR(3.2, 1.2, 0.25)} toneMapped={false} />
      </lineSegments>
      <points geometry={points}>
        <pointsMaterial map={glow} color={HDR(2.2, 3.2, 6)} size={0.75} sizeAttenuation transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </points>
      <mesh position={[0, -0.1, -0.6]}>
        <torusGeometry args={[4.6, 0.012, 8, 160]} />
        <meshBasicMaterial color={HDR(0.5, 1.2, 3)} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ── 02 · Bus Ticket Booking — a seat map picking itself ───────── */
const COLS = [-2.1, -1.1, 1.1, 2.1]
const ROWS = 8
function Seats() {
  const ref = useRef<InstancedMesh>(null)
  const geo = useMemo(() => new PlaneGeometry(0.78, 0.78), [])
  const mat = useMemo(() => new MeshBasicMaterial({ toneMapped: false }), [])
  const o = useMemo(() => new Object3D(), [])
  const col = useMemo(() => new Color(), [])
  const frame = useMemo(() => {
    const g = new BufferGeometry()
    const w = 3.2, h = 5.2
    const pts = [-w, -h, 0, w, -h, 0, w, -h, 0, w, h, 0, w, h, 0, -w, h, 0, -w, h, 0, -w, -h, 0]
    g.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3))
    return g
  }, [])
  const count = COLS.length * ROWS
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    const t = clock.elapsedTime
    let i = 0
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS.length; c++) {
        o.position.set(COLS[c], 4.2 - r * 1.2, 0)
        o.updateMatrix()
        m.setMatrixAt(i, o.matrix)
        const booked = (r * 7 + c * 3) % 5 === 0
        const pulse = Math.max(0, Math.sin(t * 1.1 - r * 0.55 - c * 0.4))
        if (booked) col.setRGB(3, 1.1, 0.2)
        else col.setRGB(0.08 + pulse * 1.4, 0.16 + pulse * 1.6, 0.4 + pulse * 3)
        m.setColorAt(i, col)
        i++
      }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <group>
      <instancedMesh ref={ref} args={[geo, mat, count]} />
      <lineSegments geometry={frame}>
        <lineBasicMaterial color={HDR(0.5, 1.2, 3)} toneMapped={false} />
      </lineSegments>
    </group>
  )
}

/* ── 03 · Train Ticket & Food — a rail loop with a train circling ─ */
function Rail() {
  const train = useRef<Group>(null)
  const sleepers = useRef<InstancedMesh>(null)
  const box = useMemo(() => new BoxGeometry(0.9, 0.04, 0.12), [])
  const mat = useMemo(() => new MeshBasicMaterial({ color: HDR(0.5, 1.1, 2.6), toneMapped: false }), [])
  const o = useMemo(() => new Object3D(), [])
  const N = 90
  const setSleepers = (m: InstancedMesh | null) => {
    if (!m) return
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2
      o.position.set(Math.cos(a) * 4.2, 0, Math.sin(a) * 4.2)
      o.rotation.set(0, -a, 0)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
    ;(sleepers as { current: InstancedMesh | null }).current = m
  }
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    train.current?.children.forEach((c, i) => {
      const a = -t * 0.7 - i * 0.14
      c.position.set(Math.cos(a) * 4.2, 0.12, Math.sin(a) * 4.2)
      c.rotation.y = -a + Math.PI / 2
      c.scale.setScalar(1 - i * 0.12)
    })
  })
  return (
    <group rotation={[0.95, 0, 0.12]}>
      {[3.95, 4.45].map((r) => (
        <mesh key={r} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r, 0.014, 8, 200]} />
          <meshBasicMaterial color={HDR(0.7, 1.6, 4)} toneMapped={false} />
        </mesh>
      ))}
      <instancedMesh ref={setSleepers} args={[box, mat, N]} />
      <group ref={train}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i}>
            <boxGeometry args={[0.5, 0.26, 0.3]} />
            <meshBasicMaterial color={i === 0 ? HDR(6, 2.4, 0.5) : HDR(3, 1.1, 0.25)} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function ProjectMotifs() {
  const root = useRef<Group>(null)
  useFrame(() => {
    if (root.current) root.current.visible = S.p > 53 && S.p < 73
  })
  return (
    <group ref={root}>
      <Motif position={[5.2, 0, -446]} win={[55.5, 58, 60.8, 62.6]}>
        <Skeleton />
      </Motif>
      <Motif position={[-5.2, 0, -504]} win={[60.2, 62.4, 64.6, 66.4]}>
        <Seats />
      </Motif>
      <Motif position={[5.2, 0, -560]} win={[64, 66.2, 68.4, 70.4]}>
        <Rail />
      </Motif>
    </group>
  )
}
