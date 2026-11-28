import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  type Group,
  Line,
  LineDashedMaterial,
  type Mesh,
  type Sprite,
  Vector3,
} from 'three'
import { type Tech, techs } from '../../data/content'
import { mulberry32 } from '../../lib/math'
import { POS } from '../layout'
import { glowTexture, raysTexture } from '../shared/textures'
import { inRange, useRangeVisible } from '../shared/useRangeVisible'
import { HOVER, S, useUI } from '../state'
import { atmoFrag, atmoVert, planetFrag, planetVert, sunFrag, sunVert } from './planetShader'
import { ShaderMat } from '../shared/ShaderMat'

const SUN = new Vector3(...POS.sun)
const RING_U = { uIn: { value: 1.45 / 2.5 } }
const HDR = (r: number, g: number, b: number) => new Color().setRGB(r, g, b)

function Sun() {
  const rays = useRef<Sprite>(null)
  const glow = useMemo(() => glowTexture(), [])
  const rayTex = useMemo(() => raysTexture(), [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
    if (rays.current) rays.current.material.rotation = clock.elapsedTime * 0.03
  })
  return (
    <group>
      <mesh>
        <sphereGeometry args={[5, 64, 64]} />
        <ShaderMat uniforms={uniforms} vertexShader={sunVert} fragmentShader={sunFrag} />
      </mesh>
      <sprite scale={[34, 34, 1]}>
        <spriteMaterial map={glow} color={HDR(2.4, 0.8, 0.14)} blending={AdditiveBlending} depthWrite={false} transparent opacity={0.9} fog={false} toneMapped={false} />
      </sprite>
      <sprite scale={[16, 16, 1]}>
        <spriteMaterial map={glow} color={HDR(3, 2.2, 1.4)} blending={AdditiveBlending} depthWrite={false} transparent opacity={0.8} fog={false} toneMapped={false} />
      </sprite>
      <sprite scale={[170, 170, 1]}>
        <spriteMaterial map={glow} color="#1f5bff" blending={AdditiveBlending} depthWrite={false} transparent opacity={0.1} fog={false} />
      </sprite>
      <sprite ref={rays} scale={[90, 90, 1]}>
        <spriteMaterial map={rayTex} color={HDR(2, 0.8, 0.25)} blending={AdditiveBlending} depthWrite={false} transparent opacity={0.3} fog={false} toneMapped={false} />
      </sprite>
      <pointLight color="#ffb070" intensity={3500} distance={0} decay={2} />
    </group>
  )
}

/** A GPU-animated ring of orbiting dust. */
function Dust({ count, r0, r1, color, size, speed }: { count: number; r0: number; r1: number; color: string; size: number; speed: number }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPx: { value: 1 }, uSize: { value: size }, uCol: { value: new Color(color) }, uSpeed: { value: speed } }), [size, color, speed])
  const geo = useMemo(() => {
    const rnd = mulberry32(Math.round(r0 * 13 + count))
    const g = new BufferGeometry()
    const a = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      a[i * 4] = rnd() * Math.PI * 2
      a[i * 4 + 1] = r0 + Math.pow(rnd(), 1.3) * (r1 - r0)
      a[i * 4 + 2] = (rnd() - 0.5) * (r1 - r0) * 0.07
      a[i * 4 + 3] = rnd()
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aD', new BufferAttribute(a, 4))
    return g
  }, [count, r0, r1])
  useFrame(({ clock, gl }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uPx.value = gl.getPixelRatio()
  })
  return (
    <points geometry={geo} frustumCulled={false} rotation={[0.08, 0, 0.04]}>
      <ShaderMat
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader={/* glsl */ `
          attribute vec4 aD; uniform float uTime, uPx, uSize, uSpeed; varying float vA;
          void main(){
            float ang = aD.x + uTime * uSpeed / (0.4 + aD.y * 0.05);
            vec3 p = vec3(cos(ang) * aD.y, aD.z, sin(ang) * aD.y);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp(uSize * (0.5 + aD.w) * uPx * (260.0 / max(1.0, -mv.z)), 1.0, 8.0 * uPx);
            vA = 0.35 + 0.65 * aD.w;
          }`}
        fragmentShader={/* glsl */ `
          uniform vec3 uCol; varying float vA;
          void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(uCol * a * 1.6, a * vA); }`}
      />
    </points>
  )
}

function OrbitLine({ radius }: { radius: number }) {
  const line = useMemo(() => {
    const pts: number[] = []
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * Math.PI * 2
      pts.push(Math.cos(a) * radius, 0, Math.sin(a) * radius)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3))
    const m = new LineDashedMaterial({ color: '#3f7bff', dashSize: 0.45, gapSize: 0.75, transparent: true, opacity: 0.3, fog: false })
    const l = new Line(g, m)
    l.computeLineDistances()
    return l
  }, [radius])
  return <primitive object={line} />
}

function Planet({ tech, index }: { tech: Tech; index: number }) {
  const setHovered = useUI((s) => s.setHovered)
  const hovered = useUI((s) => s.hovered === index)
  const pivot = useRef<Group>(null)
  const body = useRef<Group>(null)
  const mesh = useRef<Mesh>(null)
  const moon = useRef<Group>(null)
  const atoms = useRef<Group>(null)
  const st = useRef({ angle: tech.phase, ts: 1, hv: 0, spin: 0 })
  const wp = useMemo(() => new Vector3(), [])

  const uniforms = useMemo(
    () => ({
      uColA: { value: new Color(tech.color) },
      uColB: { value: new Color(tech.color2) },
      uSun: { value: SUN },
      uKind: { value: tech.kind },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uSeed: { value: index * 3.7 + 1.3 },
    }),
    [tech, index],
  )
  const atmoU = useMemo(() => ({ uCol: { value: new Color(tech.color) }, uSun: { value: SUN }, uHover: { value: 0 } }), [tech])

  useFrame(({ clock }, dt) => {
    const s = st.current
    const d = Math.min(dt, 0.05)
    s.hv += ((hovered ? 1 : 0) - s.hv) * (1 - Math.exp(-d * 6))
    s.ts += ((hovered ? 0.05 : 1) - s.ts) * (1 - Math.exp(-d * 4))
    s.angle += d * tech.speed * s.ts * 0.6
    s.spin += d * 0.18 * (0.4 + s.ts)
    const t = clock.elapsedTime
    if (pivot.current) pivot.current.rotation.y = s.angle + S.p * tech.speed * 0.06
    if (mesh.current) mesh.current.rotation.y = s.spin
    uniforms.uTime.value = t
    uniforms.uHover.value = s.hv
    atmoU.uHover.value = s.hv
    if (body.current) body.current.scale.setScalar(1 + s.hv * 0.06)
    if (moon.current) moon.current.rotation.y = t * 0.6 + index
    if (atoms.current) atoms.current.rotation.y = t * 0.35
    if (hovered && body.current) {
      body.current.getWorldPosition(wp)
      HOVER.x = wp.x
      HOVER.y = wp.y
      HOVER.z = wp.z
      HOVER.r = tech.size
    }
  })

  const R = tech.size
  const onOver = (e: { stopPropagation: () => void }) => {
    if (!inRange(37, 56)) return
    e.stopPropagation()
    setHovered(index)
    document.body.style.cursor = 'pointer'
  }
  const onOut = () => {
    if (useUI.getState().hovered === index) setHovered(null)
    document.body.style.cursor = ''
  }

  return (
    <group rotation={[tech.tilt, 0, tech.tilt * 0.6]}>
      <OrbitLine radius={tech.orbit} />
      <group ref={pivot}>
        <group position={[tech.orbit, 0, 0]}>
          <group ref={body}>
            <mesh ref={mesh}>
              <sphereGeometry args={[R, 72, 72]} />
              <ShaderMat uniforms={uniforms} vertexShader={planetVert} fragmentShader={planetFrag} />
            </mesh>
            <mesh scale={1.16}>
              <sphereGeometry args={[R, 48, 48]} />
              <ShaderMat uniforms={atmoU} vertexShader={atmoVert} fragmentShader={atmoFrag} transparent depthWrite={false} side={BackSide} blending={AdditiveBlending} />
            </mesh>
            {/* generous invisible hit-target so planets are easy to find */}
            <mesh
              onPointerOver={onOver}
              onPointerOut={onOut}
              onClick={(e) => {
                e.stopPropagation()
                if (hovered) onOut()
                else onOver(e)
              }}
            >
              <sphereGeometry args={[R * 1.7, 16, 16]} />
              <meshBasicMaterial colorWrite={false} depthWrite={false} />
            </mesh>
            {tech.kind === 1 && (
              <group ref={atoms}>
                {[0, 1, 2].map((i) => (
                  <mesh key={i} rotation={[Math.PI / 2 + i * 1.05, i * 1.05, 0]} scale={[1, 0.38, 1]}>
                    <torusGeometry args={[R * 1.75, 0.022, 8, 120]} />
                    <meshBasicMaterial color={HDR(1.2, 4, 6)} toneMapped={false} />
                  </mesh>
                ))}
              </group>
            )}
            {tech.kind === 5 && (
              <mesh rotation={[Math.PI / 2.25, 0.2, 0]}>
                <ringGeometry args={[R * 1.45, R * 2.5, 128]} />
                <ShaderMat
                  transparent
                  side={DoubleSide}
                  depthWrite={false}
                  uniforms={RING_U}
                  vertexShader={/* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
                  fragmentShader={/* glsl */ `
                    uniform float uIn; varying vec2 vUv;
                    void main(){
                      float r = length(vUv - 0.5) * 2.0;
                      float t = (r - uIn) / (1.0 - uIn);
                      float bands = 0.55 + 0.45 * sin(t * 90.0) * sin(t * 23.0 + 1.0);
                      float a = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.85, t) * bands;
                      gl_FragColor = vec4(vec3(0.85, 0.85, 0.92) * (0.5 + 0.8 * bands), a * 0.85);
                    }`}
                />
              </mesh>
            )}
            {(tech.kind === 6 || tech.kind === 7 || tech.kind === 4) && (
              <group ref={moon} rotation={[0.3, 0, 0.2]}>
                <mesh position={[R * 2.3, 0, 0]}>
                  <sphereGeometry args={[R * 0.2, 24, 24]} />
                  <meshStandardMaterial color="#b9bcc8" roughness={0.9} metalness={0.1} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  )
}

export function Skills() {
  const tier = useUI((s) => s.tier)
  const root = useRef<Group>(null)
  const hovered = useUI((s) => s.hovered)
  useRangeVisible(root, 33, 58.5)

  // the zoom only applies while this scene is on screen
  useFrame(() => {
    HOVER.active = hovered !== null && inRange(38, 56)
  })

  return (
    <group ref={root} position={POS.sun}>
      <Sun />
      <Dust count={tier === 'high' ? 5000 : 2200} r0={7} r1={12.5} color="#ff8a3a" size={0.9} speed={1.2} />
      <Dust count={tier === 'high' ? 4000 : 1600} r0={58} r1={70} color="#5a8bff" size={1.1} speed={0.5} />
      {techs.map((t, i) => (
        <Planet key={t.name} tech={t} index={i} />
      ))}
    </group>
  )
}
