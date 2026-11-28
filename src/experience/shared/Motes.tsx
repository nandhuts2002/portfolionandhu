import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color } from 'three'
import { mulberry32 } from '../../lib/math'
import { ShaderMat } from './ShaderMat'

interface Props {
  count: number
  radius: number
  height: number
  color: string
  size?: number
  speed?: number
  /** y of the base plane */
  y0?: number
  seed?: number
  hdr?: number
}

/** Rising, twinkling particles — data rain, gold dust, fireflies. Entirely GPU-animated. */
export function Motes({ count, radius, height, color, size = 1, speed = 1, y0 = 0, seed = 1, hdr = 1.6 }: Props) {
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPx: { value: 1 }, uH: { value: height }, uSize: { value: size }, uSpeed: { value: speed }, uCol: { value: new Color(color) }, uHdr: { value: hdr } }),
    [height, size, speed, color, hdr],
  )
  const geo = useMemo(() => {
    const rnd = mulberry32(seed * 977)
    const pos = new Float32Array(count * 3)
    const a = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(rnd()) * radius
      const an = rnd() * Math.PI * 2
      pos[i * 3] = Math.cos(an) * r
      pos[i * 3 + 1] = rnd() * height
      pos[i * 3 + 2] = Math.sin(an) * r
      a[i * 2] = rnd()
      a[i * 2 + 1] = rnd()
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aR', new BufferAttribute(a, 2))
    return g
  }, [count, radius, height, seed])

  useFrame(({ clock, gl }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uPx.value = gl.getPixelRatio()
  })

  return (
    <points geometry={geo} frustumCulled={false} position-y={y0}>
      <ShaderMat
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader={/* glsl */ `
          attribute vec2 aR;
          uniform float uTime, uPx, uH, uSize, uSpeed;
          varying float vA;
          void main(){
            vec3 p = position;
            float rise = uTime * uSpeed * (0.25 + aR.x * 0.75);
            p.y = mod(position.y + rise * 2.0, uH);
            p.x += sin(uTime * 0.4 + aR.y * 30.0) * 0.4;
            p.z += cos(uTime * 0.35 + aR.x * 30.0) * 0.4;
            float life = p.y / uH;
            vA = smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.6, life);
            vA *= 0.5 + 0.5 * sin(uTime * (1.0 + aR.x * 3.0) + aR.y * 40.0);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp(uSize * (0.5 + aR.y) * uPx * (200.0 / max(1.0, -mv.z)), 1.0, 9.0 * uPx);
          }`}
        fragmentShader={/* glsl */ `
          uniform vec3 uCol; uniform float uHdr; varying float vA;
          void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(uCol * uHdr * a, a * vA); }`}
      />
    </points>
  )
}
