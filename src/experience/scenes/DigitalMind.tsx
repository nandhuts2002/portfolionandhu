import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type Sprite,
  Vector3,
} from 'three'
import { clamp, mulberry32, smooth } from '../../lib/math'
import { POS } from '../layout'
import { NOISE } from '../shared/glsl'
import { codeTexture, glowTexture } from '../shared/textures'
import { useRangeVisible } from '../shared/useRangeVisible'
import { S, useUI } from '../state'
import { buildHeadCloud } from './headGeometry'
import { ShaderMat } from '../shared/ShaderMat'

const vert = /* glsl */ `
${NOISE}
attribute vec3 aHome;
attribute vec4 aRand;
uniform float uTime;
uniform float uForm;
uniform float uDetach;
uniform float uSize;
uniform float uPx;
uniform float uScan;
varying vec3 vCol;
varying float vAlpha;
void main(){
  // 1. scattered dust assembles into the head, each particle on its own schedule
  vec3 scat = normalize(vec3(aRand.x - 0.5, aRand.y - 0.5, aRand.z - 0.5) + 1e-4) * (3.0 + aRand.w * 9.0);
  float f = smoothstep(aRand.w * 0.55, aRand.w * 0.55 + 0.45, uForm);
  f = f * f * (3.0 - 2.0 * f);
  vec3 p = mix(scat, aHome, f);

  // 2. living surface shimmer
  float n = snoise(aHome * 2.2 + uTime * 0.3);
  p += normalize(aHome + vec3(0.0, 0.001, 0.0)) * n * 0.014 * f;

  // 3. particles peel away one by one and swirl into the room
  float dt = smoothstep(aRand.x * 0.75, aRand.x * 0.75 + 0.3, uDetach);
  vec3 flow = vec3(
    snoise(aHome * 1.2 + vec3(uTime * 0.1, 0.0, 0.0)),
    snoise(aHome * 1.2 + vec3(0.0, uTime * 0.1, 5.0)),
    snoise(aHome * 1.2 + vec3(9.0, 0.0, uTime * 0.1)));
  vec3 outward = normalize(aHome - vec3(0.0, 0.1, 0.0));
  p += dt * (outward * (0.5 + aRand.y * 2.6) + flow * (0.7 + aRand.z * 1.4));
  float ang = dt * (0.5 + aRand.y * 1.6) * uDetach;
  float cs = cos(ang), sn = sin(ang);
  p.xz = vec2(cs * p.x - sn * p.z, sn * p.x + cs * p.z);
  p.y += dt * uDetach * (0.3 + aRand.z * 0.8);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uSize * (0.55 + aRand.z * 1.6) * uPx * (300.0 / max(1.0, -mv.z)), 1.0, 12.0 * uPx);

  // colour: ember orange → amber, with a few electric-blue and white-hot sparks
  vec3 ember = vec3(1.0, 0.26, 0.03);
  vec3 amber = vec3(1.0, 0.62, 0.2);
  vec3 col = mix(ember, amber, smoothstep(-0.6, 0.9, aHome.y + n * 0.4));
  if (aRand.y > 0.955) col = vec3(0.25, 0.55, 1.0);
  else if (aRand.y < 0.025) col = vec3(1.0, 0.9, 0.75);
  // a scanning band of light passes over the skin
  float band = smoothstep(0.1, 0.0, abs(aHome.y - uScan));
  col += vec3(1.0, 0.55, 0.2) * band * 1.6;
  vCol = col * (1.1 + band);
  vAlpha = mix(0.9, 0.5, dt) * (0.6 + 0.4 * f);
}
`
const frag = /* glsl */ `
varying vec3 vCol;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(vCol * a, a * vAlpha);
}
`

const SNIPPETS = [
  'const idea = await imagine();',
  'git commit -m "ship it"',
  'npm run build:dreams',
  '<Universe />',
  'app.use(express.json())',
  'db.projects.find({ shipped: true })',
  'useEffect(() => { create() }, [])',
  'export default function Future() {}',
  'while (alive) { learn(); build(); }',
  "await deploy('production')",
  'const [state, setState] = useState(0)',
  'type Dream = Reality | Code',
  'flutter run --release',
  'ref.watch(imaginationProvider)',
]

function CodeFragments({ count, spread }: { count: number; spread: number }) {
  const refs = useRef<(Mesh | null)[]>([])
  const camera = useThree((s) => s.camera)
  const items = useMemo(() => {
    const rnd = mulberry32(555)
    return Array.from({ length: count }, (_, i) => {
      const text = SNIPPETS[i % SNIPPETS.length]
      const color = i % 4 === 3 ? '#79b6ff' : i % 3 === 0 ? '#ffd2a1' : '#ff9a4d'
      const { texture, aspect } = codeTexture(text, color)
      // start inside the skull, end orbiting around it
      const a = rnd() * Math.PI * 2
      const r = 0.1 + rnd() * 0.5
      const home = new Vector3(Math.cos(a) * r * 0.8, (rnd() - 0.35) * 1.5, Math.sin(a) * r * 0.9 + 0.1).multiplyScalar(spread)
      const out = new Vector3(Math.cos(a), (rnd() - 0.5) * 0.9, Math.sin(a)).normalize().multiplyScalar((1.3 + rnd() * 1.6) * spread)
      return { texture, aspect, home, out, phase: rnd() * 10, h: 0.55 + rnd() * 0.5, delay: rnd() * 0.5, spd: 0.4 + rnd() * 0.5 }
    })
  }, [count, spread])
  const tmp = useMemo(() => new Vector3(), [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    items.forEach((it, i) => {
      const m = refs.current[i]
      if (!m) return
      const mat = m.material as MeshBasicMaterial
      const d = smooth(0.1 + it.delay * 0.5, 0.75, S.detach)
      tmp.copy(it.home).lerp(it.out, d)
      tmp.y += Math.sin(t * it.spd + it.phase) * 0.35
      // slow orbit
      const ang = t * 0.05 * it.spd + d * 0.6
      const cs = Math.cos(ang), sn = Math.sin(ang)
      m.position.set(cs * tmp.x - sn * tmp.z, tmp.y, sn * tmp.x + cs * tmp.z)
      m.quaternion.copy(camera.quaternion)
      const appear = smooth(it.delay * 0.4, it.delay * 0.4 + 0.45, S.code)
      mat.opacity = appear * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 * it.spd + it.phase))) * (1 - smooth(0.9, 1, S.detach) * 0.5)
      m.visible = mat.opacity > 0.01
    })
  })

  return (
    <group>
      {items.map((it, i) => (
        <mesh key={i} ref={(m) => void (refs.current[i] = m)} scale={[it.h * it.aspect, it.h, 1]} renderOrder={3}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={it.texture} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} fog={false} opacity={0} color={new Color(1.6, 1.6, 1.6)} />
        </mesh>
      ))}
    </group>
  )
}

export function DigitalMind() {
  const tier = useUI((s) => s.tier)
  const size = useThree((s) => s.size)
  const root = useRef<Group>(null)
  const head = useRef<Group>(null)
  const halo = useRef<Sprite>(null)
  useRangeVisible(root, 17, 39)

  const count = tier === 'high' ? 34000 : 15000
  const geo = useMemo(() => {
    const c = buildHeadCloud(count)
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(c.home, 3)) // required by three for bounds; shader uses aHome
    g.setAttribute('aHome', new BufferAttribute(c.home, 3))
    g.setAttribute('aRand', new BufferAttribute(c.rand, 4))
    return g
  }, [count])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uForm: { value: 0 },
      uDetach: { value: 0 },
      uSize: { value: 0.3 },
      uPx: { value: 1 },
      uScan: { value: 0 },
    }),
    [],
  )
  const glow = useMemo(() => glowTexture(), [])

  const wide = size.width / size.height > 1.15
  const scale = wide ? 10.5 : 8.2

  useFrame(({ clock, gl }) => {
    if (!root.current?.visible) return
    const t = clock.elapsedTime
    uniforms.uTime.value = t
    uniforms.uForm.value = S.form
    uniforms.uDetach.value = S.detach
    uniforms.uPx.value = gl.getPixelRatio()
    uniforms.uSize.value = 0.3 * clamp(size.height / 900, 0.7, 1.3)
    uniforms.uScan.value = Math.sin(t * 0.5) * 1.1 - 0.15
    const k = clamp((S.p - 19) / 16)
    if (head.current) {
      head.current.rotation.y = -1.1 + k * 2.5 + Math.sin(t * 0.2) * 0.05
      head.current.rotation.x = Math.sin(t * 0.13) * 0.03
    }
    if (halo.current) {
      const s = scale * (4.2 + S.detach * 2.5)
      halo.current.scale.set(s, s, 1)
      halo.current.material.opacity = 0.3 * smooth(0, 0.6, S.form) * (1 - S.detach * 0.4)
    }
  })

  return (
    <group ref={root} position={[POS.head[0] + (wide ? 8 : 0), POS.head[1] + (wide ? 0 : 6), POS.head[2]]}>
      <sprite ref={halo} position={[0, 0, -6]}>
        <spriteMaterial map={glow} color="#ff4a05" blending={AdditiveBlending} depthWrite={false} transparent fog={false} opacity={0} />
      </sprite>
      <group ref={head} scale={scale}>
        <points geometry={geo} frustumCulled={false}>
          <ShaderMat vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} blending={AdditiveBlending} />
        </points>
      </group>
      <CodeFragments count={tier === 'high' ? 16 : 9} spread={scale * 0.9} />
    </group>
  )
}
