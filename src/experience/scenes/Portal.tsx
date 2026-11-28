import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  EdgesGeometry,
  type Group,
  IcosahedronGeometry,
  type Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  type Sprite,
  Vector3,
} from 'three'
import { mulberry32, smooth } from '../../lib/math'
import { POS } from '../layout'
import { NOISE } from '../shared/glsl'
import { glowTexture, raysTexture } from '../shared/textures'
import { useRangeVisible } from '../shared/useRangeVisible'
import { S, useUI } from '../state'
import { ShaderMat } from '../shared/ShaderMat'

const HDR = (r: number, g: number, b: number) => new Color().setRGB(r, g, b)
const RADIUS = 18

const horizonFrag = /* glsl */ `
${NOISE}
uniform float uTime;
uniform float uOpen;
uniform float uPulse;
varying vec2 vUv;
void main(){
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float open = smoothstep(0.0, 1.0, uOpen);
  if (r > open) discard;
  float n = fbm(vec3(p * 1.6, uTime * 0.1));
  float spiral = sin(a * 3.0 + log(r + 0.04) * 7.0 - uTime * 1.1 + n * 3.4);
  float arms = smoothstep(0.1, 1.0, spiral * 0.5 + 0.5);
  float body = smoothstep(0.12, 0.95, r);
  float inten = arms * body * (0.5 + 0.9 * smoothstep(0.5, 1.0, r));
  vec3 ember = vec3(1.0, 0.3, 0.04);
  vec3 hot = vec3(1.0, 0.78, 0.4);
  vec3 col = mix(ember, hot, smoothstep(0.55, 1.0, inten + n * 0.2)) * inten * 2.6;
  // electric-blue filaments riding the swirl
  float fil = smoothstep(0.93, 0.995, 1.0 - abs(snoise(vec3(p * 3.0, uTime * 0.15 + a))));
  col += vec3(0.2, 0.55, 1.0) * fil * body * 1.8;
  // the lensing rim
  float rim = smoothstep(0.82, 1.0, r / max(open, 0.001));
  col += vec3(1.0, 0.45, 0.1) * rim * 1.6;
  // dark heart so text stays legible; it brightens when the portal ignites
  float heart = smoothstep(0.0, 0.5, r);
  col = mix(vec3(0.0), col, heart) + vec3(1.0, 0.55, 0.2) * uPulse * (1.0 - r) * 0.8;
  gl_FragColor = vec4(col, 1.0);
}
`

function Accretion({ count }: { count: number }) {
  const geo = useMemo(() => {
    const rnd = mulberry32(606)
    const g = new BufferGeometry()
    const a = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      a[i * 4] = rnd() * Math.PI * 2
      a[i * 4 + 1] = RADIUS + 1 + Math.pow(rnd(), 1.5) * 26
      a[i * 4 + 2] = (rnd() - 0.5) * (2 + rnd() * 7)
      a[i * 4 + 3] = rnd()
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aD', new BufferAttribute(a, 4))
    return g
  }, [count])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPx: { value: 1 }, uBurst: { value: 0 }, uIn: { value: 0 } }), [])
  useFrame(({ clock, gl }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uPx.value = gl.getPixelRatio()
    uniforms.uBurst.value = S.burst
    uniforms.uIn.value = smooth(0, 1, S.portal)
  })
  return (
    <points geometry={geo} frustumCulled={false}>
      <ShaderMat
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader={/* glsl */ `
          attribute vec4 aD; uniform float uTime, uPx, uBurst, uIn; varying vec3 vC; varying float vA;
          void main(){
            float rad = aD.y * (1.0 + uBurst * (0.6 + aD.w * 3.0));
            float ang = aD.x + uTime * (6.0 / sqrt(aD.y)) * 0.5 * (1.0 + uBurst * 2.0);
            vec3 p = vec3(cos(ang) * rad, sin(ang) * rad * 0.96, aD.z * (1.0 + uBurst * 4.0));
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp((0.7 + aD.w * 1.6) * uPx * (300.0 / max(1.0, -mv.z)), 1.0, 9.0 * uPx);
            vC = aD.w > 0.82 ? vec3(0.3, 0.6, 1.0) : mix(vec3(1.0, 0.3, 0.05), vec3(1.0, 0.75, 0.4), aD.w);
            vA = uIn * (0.4 + 0.6 * aD.w) * (1.0 - uBurst * 0.55);
          }`}
        fragmentShader={/* glsl */ `
          varying vec3 vC; varying float vA;
          void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vC * 2.2 * a, a * vA); }`}
      />
    </points>
  )
}

/** Small totems of every world, spiralling into the portal as the story converges. */
function Convergence() {
  const g = useRef<(Group | null)[]>([])
  const metal = useMemo(() => new MeshStandardMaterial({ color: '#08080b', metalness: 1, roughness: 0.3 }), [])
  const glow = useMemo(() => glowTexture(), [])
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(3, 3, 3)), [])
  const gold = useMemo(() => new MeshStandardMaterial({ color: '#f0bf4c', metalness: 1, roughness: 0.15, flatShading: true }), [])
  const pts = useMemo(() => {
    const rnd = mulberry32(3)
    const pos = new Float32Array(500 * 3)
    for (let i = 0; i < 500; i++) {
      const v = new Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize().multiplyScalar(1.5 + rnd() * 0.15)
      pos.set(v.toArray(), i * 3)
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(pos, 3))
    return geo
  }, [])
  const items = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.4
        return { a, r: 46 + (i % 3) * 14, z: 40 + (i % 2) * 18 + i * 3, ph: i * 1.3, spin: 0.4 + i * 0.07 }
      }),
    [],
  )
  const tmp = useMemo(() => new Vector3(), [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    items.forEach((it, i) => {
      const o = g.current[i]
      if (!o) return
      const c = smooth(0.0 + i * 0.03, 0.92, S.converge)
      const appear = smooth(0, 0.18, S.converge)
      const ang = it.a + c * 5.5 + t * 0.05
      const rr = it.r * (1 - c * c) + 0.001
      tmp.set(Math.cos(ang) * rr, Math.sin(ang) * rr * 0.75, it.z * (1 - c))
      o.position.copy(tmp)
      const sc = appear * (1 - smooth(0.82, 1.0, c)) * (0.8 + 0.4 * Math.sin(t * 2 + it.ph) * 0.1)
      o.scale.setScalar(Math.max(0.0001, sc))
      o.visible = sc > 0.01
      o.rotation.set(t * 0.3 * it.spin + it.ph, t * 0.45 * it.spin, 0)
    })
  })

  const wrap = (i: number, children: React.ReactNode) => (
    <group key={i} ref={(o) => void (g.current[i] = o)}>
      {children}
      <sprite scale={[11, 11, 1]}>
        <spriteMaterial map={glow} color={i % 2 ? '#4a86ff' : '#ff7a2a'} blending={AdditiveBlending} depthWrite={false} transparent opacity={0.65} fog={false} />
      </sprite>
    </group>
  )

  return (
    <group>
      {wrap(
        0,
        <>
          <mesh material={metal}>
            <boxGeometry args={[3, 3, 3]} />
          </mesh>
          <lineSegments geometry={edges}>
            <lineBasicMaterial color={HDR(5, 1.8, 0.3)} toneMapped={false} />
          </lineSegments>
        </>,
      )}
      {wrap(
        1,
        <points geometry={pts}>
          <pointsMaterial color={HDR(3, 1.2, 0.3)} size={0.14} transparent opacity={0.9} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </points>,
      )}
      {wrap(
        2,
        <>
          <mesh>
            <icosahedronGeometry args={[1.5, 2]} />
            <meshBasicMaterial color={HDR(0.6, 1.4, 3.4)} toneMapped={false} />
          </mesh>
          <mesh rotation-x={1.2}>
            <torusGeometry args={[2.5, 0.05, 8, 64]} />
            <meshBasicMaterial color={HDR(3, 3, 3.4)} toneMapped={false} />
          </mesh>
        </>,
      )}
      {wrap(
        3,
        <mesh>
          <planeGeometry args={[4.2, 2.6]} />
          <meshBasicMaterial color={HDR(0.4, 1.6, 3.2)} side={DoubleSide} toneMapped={false} />
        </mesh>,
      )}
      {wrap(
        4,
        <mesh>
          <coneGeometry args={[2, 3.4, 5]} />
          <meshStandardMaterial color="#2f8a56" roughness={0.8} flatShading emissive="#0b3a22" />
        </mesh>,
      )}
      {wrap(
        5,
        <mesh geometry={new OctahedronGeometry(1.7, 0)} material={gold} />,
      )}
      {wrap(
        6,
        <mesh geometry={new IcosahedronGeometry(1.3, 0)}>
          <meshBasicMaterial color={HDR(4, 1.5, 0.3)} wireframe toneMapped={false} />
        </mesh>,
      )}
    </group>
  )
}

export function Portal() {
  const tier = useUI((s) => s.tier)
  const root = useRef<Group>(null)
  const ring = useRef<Group>(null)
  const ringOuter = useRef<Mesh>(null)
  const shock1 = useRef<Mesh>(null)
  const shock2 = useRef<Mesh>(null)
  const halo = useRef<Sprite>(null)
  const rays = useRef<Sprite>(null)
  const disc = useRef<Mesh>(null)
  useRangeVisible(root, 72, 93)
  const glow = useMemo(() => glowTexture(), [])
  const rayTex = useMemo(() => raysTexture(), [])
  const metal = useMemo(() => new MeshStandardMaterial({ color: '#06060a', metalness: 1, roughness: 0.3, envMapIntensity: 1.2 }), [])
  const block = useMemo(() => new BoxGeometry(1.6, 3.2, 2.4), [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uOpen: { value: 0 }, uPulse: { value: 0 } }), [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const open = smooth(0, 1, S.portal)
    uniforms.uTime.value = t
    uniforms.uOpen.value = open
    uniforms.uPulse.value = Math.sin(Math.PI * S.burst) * 1.4 + smooth(0.85, 1, S.converge) * 0.4
    if (ring.current) {
      ring.current.rotation.z = -t * 0.04
      ring.current.scale.setScalar(0.2 + 0.8 * smooth(0, 0.7, S.portal))
    }
    if (ringOuter.current) ringOuter.current.rotation.z = t * 0.06
    if (disc.current) disc.current.visible = open > 0.002
    if (halo.current) {
      const s = 110 + S.burst * 60 + Math.sin(t * 1.4) * 4
      halo.current.scale.set(s, s, 1)
      halo.current.material.opacity = 0.08 + 0.28 * open + Math.sin(Math.PI * S.burst) * 0.25
    }
    if (rays.current) {
      rays.current.material.rotation = t * 0.03
      const s = 160 + S.burst * 80
      rays.current.scale.set(s, s, 1)
      rays.current.material.opacity = 0.12 + 0.3 * open + Math.sin(Math.PI * S.burst) * 0.3 - S.burst * 0.1
    }
    // shockwaves from the ignition
    const b = S.burst
    ;[shock1, shock2].forEach((r, i) => {
      const m = r.current
      if (!m) return
      const k = Math.max(0, b - i * 0.12)
      m.visible = k > 0.001 && k < 0.999
      const s = RADIUS * (1 + k * (5 + i * 2))
      m.scale.set(s, s, 1)
      ;(m.material as MeshStandardMaterial).opacity = (1 - k) * (1 - k) * 0.9
    })
  })

  return (
    <group ref={root} position={POS.portal}>
      <sprite ref={halo} position={[0, 0, -4]}>
        <spriteMaterial map={glow} color={HDR(2.2, 0.7, 0.12)} blending={AdditiveBlending} depthWrite={false} transparent fog={false} toneMapped={false} />
      </sprite>
      <sprite ref={rays} position={[0, 0, -6]}>
        <spriteMaterial map={rayTex} color={HDR(2, 0.8, 0.3)} blending={AdditiveBlending} depthWrite={false} transparent fog={false} toneMapped={false} />
      </sprite>

      <group ref={ring}>
        <mesh>
          <torusGeometry args={[RADIUS, 0.55, 24, 240]} />
          <meshBasicMaterial color={HDR(6, 2.1, 0.4)} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[RADIUS - 1.3, 0.14, 12, 240]} />
          <meshBasicMaterial color={HDR(0.8, 2.2, 6)} toneMapped={false} />
        </mesh>
        <mesh ref={ringOuter}>
          <torusGeometry args={[RADIUS + 2.6, 0.08, 8, 240, Math.PI * 1.7]} />
          <meshBasicMaterial color={HDR(3, 1.2, 0.3)} toneMapped={false} />
        </mesh>
        {Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2
          return <mesh key={i} geometry={block} material={metal} position={[Math.cos(a) * (RADIUS + 0.2), Math.sin(a) * (RADIUS + 0.2), 0]} rotation={[0, 0, a]} scale={[1, i % 2 ? 0.8 : 1.2, 1]} />
        })}
      </group>

      <mesh ref={disc} position={[0, 0, -0.2]}>
        <circleGeometry args={[RADIUS - 0.5, 128]} />
        <ShaderMat
          uniforms={uniforms}
          vertexShader={/* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
          fragmentShader={horizonFrag}
        />
      </mesh>

      <mesh ref={shock1}>
        <ringGeometry args={[0.96, 1, 160]} />
        <meshStandardMaterial color="#000" emissive={HDR(5, 1.8, 0.4)} transparent toneMapped={false} depthWrite={false} side={DoubleSide} blending={AdditiveBlending} />
      </mesh>
      <mesh ref={shock2}>
        <ringGeometry args={[0.97, 1, 160]} />
        <meshStandardMaterial color="#000" emissive={HDR(0.8, 2, 5)} transparent toneMapped={false} depthWrite={false} side={DoubleSide} blending={AdditiveBlending} />
      </mesh>

      <Accretion count={tier === 'high' ? 6500 : 2600} />
      <Convergence />
    </group>
  )
}
