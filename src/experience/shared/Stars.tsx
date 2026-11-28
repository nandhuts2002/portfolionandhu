import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, type LineSegments } from 'three'
import { mulberry32 } from '../../lib/math'
import { S } from '../state'
import { useUI } from '../state'
import { POS } from '../layout'
import { ShaderMat } from './ShaderMat'

const vert = /* glsl */ `
attribute float aSeed;
attribute vec3 aTint;
attribute float aEnd;
uniform float uTime;
uniform float uPx;
uniform float uSwirl;
uniform float uStretch;
uniform float uSize;
varying vec3 vTint;
varying float vTw;
varying float vDepth;
void main(){
  vec3 p = position;
  // the whole star tunnel twists into the portal at the end
  vec2 d = p.xy;
  float r = length(d);
  float ang = uSwirl * (70.0 / (r + 25.0)) * smoothstep(-640.0, -860.0, p.z);
  float c = cos(ang), s = sin(ang);
  p.xy = vec2(c*d.x - s*d.y, s*d.x + c*d.y);
  p.z -= aEnd * uStretch * (0.4 + aSeed);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float tw = 0.65 + 0.35 * sin(uTime * (0.8 + aSeed * 2.4) + aSeed * 60.0);
  vTw = tw;
  vTint = aTint;
  vDepth = -mv.z;
  gl_PointSize = clamp(uSize * (0.6 + aSeed * 1.9) * uPx * (260.0 / max(1.0, -mv.z)), 1.0, 14.0 * uPx);
}
`
const fragPoints = /* glsl */ `
uniform float uFade;
varying vec3 vTint;
varying float vTw;
varying float vDepth;
void main(){
  vec2 q = gl_PointCoord - 0.5;
  float d = length(q);
  float a = smoothstep(0.5, 0.0, d);
  a = a*a * 1.2;
  float near = smoothstep(2.0, 14.0, vDepth);
  gl_FragColor = vec4(vTint * (1.6 * vTw), a * near * uFade);
}
`
const fragLines = /* glsl */ `
uniform float uFade;
uniform float uWarp;
varying vec3 vTint;
varying float vTw;
varying float vDepth;
void main(){
  float near = smoothstep(3.0, 30.0, vDepth);
  gl_FragColor = vec4(vTint * 2.2, uWarp * uFade * near * 0.9);
}
`

export function Stars() {
  const tier = useUI((s) => s.tier)
  const count = tier === 'high' ? 7000 : 3200
  const lines = useRef<LineSegments>(null)

  const { geo, lineGeo } = useMemo(() => {
    const rnd = mulberry32(1337)
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    const tint = new Float32Array(count * 3)
    const white = new Color('#cfd8ff')
    const orange = new Color('#ff8a3d')
    const blue = new Color('#58a6ff')
    const tmp = new Color()
    for (let i = 0; i < count; i++) {
      // a long tube along -Z, hollow around the flight path so nothing clips the lens
      const zt = rnd()
      const z = 120 - zt * (120 + Math.abs(POS.portal[2]) + 160)
      const r = 9 + Math.pow(rnd(), 0.62) * 260
      const a = rnd() * Math.PI * 2
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = Math.sin(a) * r * 0.7
      pos[i * 3 + 2] = z
      seed[i] = rnd()
      const k = rnd()
      tmp.copy(k < 0.7 ? white : k < 0.85 ? orange : blue).multiplyScalar(0.55 + rnd() * 0.6)
      tint.set([tmp.r, tmp.g, tmp.b], i * 3)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 1))
    g.setAttribute('aTint', new BufferAttribute(tint, 3))
    g.setAttribute('aEnd', new BufferAttribute(new Float32Array(count), 1))

    // line version: every star duplicated, 2nd vertex stretches back along Z during warp
    const lp = new Float32Array(count * 6)
    const ls = new Float32Array(count * 2)
    const lt = new Float32Array(count * 6)
    const le = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      for (let v = 0; v < 2; v++) {
        const o = i * 2 + v
        lp.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], o * 3)
        lt.set([tint[i * 3], tint[i * 3 + 1], tint[i * 3 + 2]], o * 3)
        ls[o] = seed[i]
        le[o] = v
      }
    }
    const lg = new BufferGeometry()
    lg.setAttribute('position', new BufferAttribute(lp, 3))
    lg.setAttribute('aSeed', new BufferAttribute(ls, 1))
    lg.setAttribute('aTint', new BufferAttribute(lt, 3))
    lg.setAttribute('aEnd', new BufferAttribute(le, 1))
    return { geo: g, lineGeo: lg }
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPx: { value: 1 },
      uSwirl: { value: 0 },
      uStretch: { value: 0 },
      uSize: { value: 1 },
      uFade: { value: 1 },
      uWarp: { value: 0 },
    }),
    [],
  )

  useFrame(({ clock, gl }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uPx.value = gl.getPixelRatio()
    uniforms.uSwirl.value = S.converge * 1.4 + S.burst * 0.6
    uniforms.uStretch.value = S.warp * 26
    uniforms.uWarp.value = S.warp
    if (lines.current) lines.current.visible = S.warp > 0.02
  })

  return (
    <group>
      <points geometry={geo} frustumCulled={false}>
        <ShaderMat
          vertexShader={vert}
          fragmentShader={fragPoints}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
      <lineSegments ref={lines} geometry={lineGeo} frustumCulled={false}>
        <ShaderMat
          vertexShader={vert}
          fragmentShader={fragLines}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </lineSegments>
    </group>
  )
}
